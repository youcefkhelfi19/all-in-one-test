# Blocks the Windows key, media, browser, launch and sleep keys from reaching the system while the Keyboard Tester window is focused,
# and reports it to the app instead. It does not record or store any keys.
Add-Type -TypeDefinition @"
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;

public static class KbHook
{
    delegate IntPtr LowLevelKeyboardProc(int nCode, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll", SetLastError = true)]
    static extern IntPtr SetWindowsHookEx(int idHook, LowLevelKeyboardProc lpfn, IntPtr hMod, uint dwThreadId);
    [DllImport("user32.dll")]
    static extern IntPtr CallNextHookEx(IntPtr hhk, int nCode, IntPtr wParam, IntPtr lParam);
    [DllImport("user32.dll")]
    static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")]
    static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
    [DllImport("user32.dll")]
    static extern int GetMessage(out MSG msg, IntPtr hWnd, uint min, uint max);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    static extern IntPtr GetModuleHandle(string name);

    [StructLayout(LayoutKind.Sequential)]
    struct MSG { public IntPtr hwnd; public uint message; public IntPtr wParam; public IntPtr lParam; public uint time; public int x; public int y; }

    static LowLevelKeyboardProc proc = Callback;
    static IntPtr targetWindow;

    static IntPtr Callback(int nCode, IntPtr wParam, IntPtr lParam)
    {
        if (nCode >= 0)
        {
            int vk = Marshal.ReadInt32(lParam);
            if (vk == 0x5B || vk == 0x5C || vk == 0x5F || (vk >= 0xA6 && vk <= 0xB7))
            {
                if (GetForegroundWindow() == targetWindow)
                {
                    int msg = wParam.ToInt32();
                    bool isDown = (msg == 0x100 || msg == 0x104);
                    Console.WriteLine((isDown ? "down " : "up ") + vk);
                    Console.Out.Flush();
                    return (IntPtr)1; // swallow it: no Start menu, no volume change
                }
            }
        }
        return CallNextHookEx(IntPtr.Zero, nCode, wParam, lParam);
    }

    static void Watch(int pid)
    {
        while (true)
        {
            Thread.Sleep(2000);
            try { Process.GetProcessById(pid); }
            catch (ArgumentException) { Environment.Exit(0); }
        }
    }

    public static void Run(int pid, long hwnd)
    {
        targetWindow = new IntPtr(hwnd);
        Thread t = new Thread(() => Watch(pid));
        t.IsBackground = true;
        t.Start();
        IntPtr mod = GetModuleHandle(Process.GetCurrentProcess().MainModule.ModuleName);
        SetWindowsHookEx(13, proc, mod, 0);
        MSG m;
        while (GetMessage(out m, IntPtr.Zero, 0, 0) > 0) { }
    }
}
"@
[KbHook]::Run(__PID__, __HWND__)
