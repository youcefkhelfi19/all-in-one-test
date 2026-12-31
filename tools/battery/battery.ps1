# Prints the battery state as one JSON line every 2 seconds
$ErrorActionPreference = 'SilentlyContinue'
function Wmi($class) { Get-CimInstance -Namespace root\wmi -ClassName $class | Select-Object -First 1 }

# Windows' own battery report fills in what WMI leaves out on many laptops
$file = Join-Path $env:TEMP "laptop-tester-battery-__PID__.xml"
powercfg /batteryreport /xml /output $file | Out-Null
$report = @(([xml](Get-Content $file -Raw)).BatteryReport.Batteries.Battery)[0]
Remove-Item $file

$static = Wmi BatteryStaticData
$chem = ''
if ($static.Chemistry) { $chem = [Text.Encoding]::ASCII.GetString([BitConverter]::GetBytes([uint32]$static.Chemistry)).Trim([char]0, ' ') }
function First($a, $b) { if ($a) { $a } else { $b } }

while (Get-Process -Id __PID__) {
    $win32 = Get-CimInstance Win32_Battery | Select-Object -First 1
    $status = Wmi BatteryStatus
    $temp = (Wmi BatteryTemperature).Temperature
    [Console]::WriteLine((@{
        present = [bool]($win32 -or $status)
        percent = $win32.EstimatedChargeRemaining
        minutes = $win32.EstimatedRunTime
        voltage = $status.Voltage
        charge = $status.ChargeRate
        discharge = $status.DischargeRate
        online = $status.PowerOnline
        maker = "$(First $report.Manufacturer $static.ManufactureName)"
        serial = "$(First $report.SerialNumber $static.SerialNumber)"
        date = "$($report.ManufactureDate)"
        chemistry = "$(First $report.Chemistry $chem)"
        design = First $report.DesignCapacity $static.DesignedCapacity
        full = First (Wmi BatteryFullChargedCapacity).FullChargedCapacity $report.FullChargeCapacity
        cycles = First (Wmi BatteryCycleCount).CycleCount $report.CycleCount
        temperature = $temp
    } | ConvertTo-Json -Compress))
    Start-Sleep -Seconds 2
}
