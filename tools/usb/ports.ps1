# Lists the laptop's external USB ports once a second as one JSON line
Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;

public static class Usb {
    [DllImport("cfgmgr32.dll", CharSet=CharSet.Unicode)]
    static extern int CM_Get_Device_Interface_List_Size(out int len, ref Guid g, string id, int flags);
    [DllImport("cfgmgr32.dll", CharSet=CharSet.Unicode)]
    static extern int CM_Get_Device_Interface_List(ref Guid g, string id, char[] buf, int len, int flags);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode)]
    static extern SafeFileHandle CreateFile(string n, uint access, uint share, IntPtr sec, uint disp, uint flags, IntPtr t);
    [DllImport("kernel32.dll")]
    static extern bool DeviceIoControl(SafeFileHandle h, uint code, byte[] i, int il, byte[] o, int ol, out int ret, IntPtr ov);

    static byte[] Ask(SafeFileHandle h, uint code, int port, int size) {
        byte[] b = new byte[size]; int n;
        BitConverter.GetBytes(port).CopyTo(b, 0);
        return DeviceIoControl(h, code, b, size, b, size, out n, IntPtr.Zero) ? b : null;
    }

    class Port { public int Hub, Number, Status, Vid, Pid; public bool Fast, TypeC; public string Key, Twin; public Port Main; }

    static string HubName(string s) {
        int i = s.ToUpper().IndexOf("ROOT_HUB");
        return i < 0 ? "" : s.Substring(i).ToUpper();
    }

    public static string Scan() {
        Guid hub = new Guid("f18a0e88-c30c-11d0-8815-00a0c906bed8");
        int len; CM_Get_Device_Interface_List_Size(out len, ref hub, null, 0);
        char[] buf = new char[len]; CM_Get_Device_Interface_List(ref hub, null, buf, len, 0);
        List<Port> all = new List<Port>();
        Dictionary<string, Port> byKey = new Dictionary<string, Port>();
        int hubNumber = 0;
        foreach (string path in new string(buf).Split(new char[]{'\0'}, StringSplitOptions.RemoveEmptyEntries)) {
            if (HubName(path) == "") continue;
            hubNumber++;
            using (SafeFileHandle h = CreateFile(path, 0x40000000, 2, IntPtr.Zero, 3, 0, IntPtr.Zero)) {
                byte[] node = h.IsInvalid ? null : Ask(h, 0x220408, 0, 128);
                if (node == null) continue;
                for (int p = 1; p <= node[6]; p++) {
                    byte[] prop = Ask(h, 0x220458, p, 1024);
                    byte[] con = Ask(h, 0x220448, p, 512);
                    if (con == null || (prop != null && (prop[8] & 1) == 0)) continue; // internal port
                    Port x = new Port();
                    x.Hub = hubNumber; x.Number = p; x.Key = HubName(path) + ":" + p;
                    x.TypeC = prop != null && (prop[8] & 8) != 0;
                    if (prop != null && BitConverter.ToUInt16(prop, 14) > 0) {
                        string link = System.Text.Encoding.Unicode.GetString(prop, 16, 1000).Split('\0')[0];
                        x.Twin = HubName(link) + ":" + BitConverter.ToUInt16(prop, 14);
                    }
                    // does this port speak USB 3?
                    byte[] v2 = new byte[16]; int n;
                    BitConverter.GetBytes(p).CopyTo(v2, 0); v2[4] = 16; v2[8] = 4;
                    x.Fast = DeviceIoControl(h, 0x22045C, v2, 16, v2, 16, out n, IntPtr.Zero) && (v2[8] & 4) != 0;
                    x.Status = BitConverter.ToInt32(con, 31);
                    x.Vid = BitConverter.ToUInt16(con, 12); x.Pid = BitConverter.ToUInt16(con, 14);
                    all.Add(x); byKey[x.Key] = x;
                }
            }
        }
        // One socket has a USB 2 and a USB 3 port. First use the pairs Windows reports,
        // even when the two halves are on different hubs.
        foreach (Port x in all) {
            Port t;
            if (x.Main == null && x.Twin != null && byKey.TryGetValue(x.Twin, out t) && t != x && t.Main == null) {
                t.Main = x; x.Main = x;
            }
        }
        // Some laptops report no pairs: match the remaining USB 3 and USB 2 ports in order.
        foreach (Port fast in all) {
            if (fast.Main != null || !fast.Fast) continue;
            foreach (Port slow in all) {
                if (slow.Main != null || slow.Fast || slow.Hub != fast.Hub) continue;
                fast.Main = slow; slow.Main = slow; break;
            }
        }
        List<string> result = new List<string>();
        foreach (Port x in all) {
            if (x.Main != null && x.Main != x) continue;
            Port used = x; bool typeC = false;
            foreach (Port y in all) {
                if (y != x && y.Main != x) continue;
                typeC |= y.TypeC;
                if (y.Status != 0) used = y;
            }
            result.Add(string.Format("{{\"id\":\"{0}-{1}\",\"typeC\":{2},\"status\":{3},\"device\":\"{4:X4}:{5:X4}\"}}",
                x.Hub, x.Number, typeC ? "true" : "false", used.Status, used.Vid, used.Pid));
        }
        return "[" + string.Join(",", result.ToArray()) + "]";
    }
}
"@
while (Get-Process -Id __PID__ -ErrorAction SilentlyContinue) {
    [Console]::WriteLine([Usb]::Scan())
    Start-Sleep -Seconds 1
}
