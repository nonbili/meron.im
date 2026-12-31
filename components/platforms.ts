import { DOWNLOADS } from "@/lib/site";

export const platforms = [
  { id: "macos", name: "macOS", builds: DOWNLOADS.macOS, noteKey: "download.macosNote" },
  { id: "windows", name: "Windows", builds: DOWNLOADS.Windows, noteKey: "download.windowsNote" },
  { id: "linux", name: "Linux", builds: DOWNLOADS.Linux },
  { id: "ios", name: "iOS", builds: DOWNLOADS.iOS },
  { id: "android", name: "Android", builds: DOWNLOADS.Android },
];
