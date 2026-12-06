# Builds shop/*.jpg from the merch set mockups (ImageGen PNGs, 6 products per set).
# Usage: powershell -File tools/make-shop-images.ps1 -Src "<merch/sound-psychos folder>"
# Each set: shop/<motif>-<skin>.jpg (whole set) + shop/<motif>-<skin>-<product>.jpg (crops).
# Products are found by edges: background is smooth, products are not. Top row: tee, hoodie, cap;
# bottom row: shorts, socks, pad. Rows and products are cut where the edge profile is emptiest.
param([Parameter(Mandatory)][string]$Src, [string]$Out = "$PSScriptRoot/../shop")
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Collections.Generic; using System.Linq;
public static class Seg {
  // edge mask: brightness jump > T to the right or below neighbour (2 px apart)
  static bool[,] Edges(Bitmap b, int T) {
    int w = b.Width, h = b.Height;
    var d = b.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
    var px = new byte[d.Stride * h]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0, px, 0, px.Length); b.UnlockBits(d);
    var L = new int[w, h];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int i = y * d.Stride + x * 3; L[x, y] = px[i] + px[i + 1] * 2 + px[i + 2]; }
    var m = new bool[w, h];
    for (int y = 0; y < h - 2; y++) for (int x = 0; x < w - 2; x++)
      m[x, y] = Math.Abs(L[x, y] - L[x + 2, y]) > T * 4 || Math.Abs(L[x, y] - L[x, y + 2]) > T * 4;
    return m;
  }
  // middle of the emptiest run of profile p in [lo, hi): where two products are furthest apart
  static int MinAt(int[] p, int lo, int hi) {
    int best = lo; for (int i = lo; i < hi; i++) if (p[i] < p[best]) best = i;
    int end = best; while (end + 1 < hi && p[end + 1] == p[best]) end++;
    return (best + end) / 2;
  }
  // returns 6 rects (tee, hoodie, cap, shorts, socks, pad); products may nearly touch, so cut at profile minima
  public static Rectangle[] Find(Bitmap b) {
    // work on a 1/4 image: averages out fabric grain and background noise
    const int S = 4; var sm = new Bitmap(b.Width / S, b.Height / S);
    using (var g = Graphics.FromImage(sm)) { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.DrawImage(b, 0, 0, sm.Width, sm.Height); }
    int w = sm.Width, h = sm.Height; var m = Edges(sm, 10);
    int mx = w / 60, my = h / 60; // ignore frame margin (vignette, image border)
    var rowP = new int[h]; for (int y = my; y < h - my; y++) for (int x = mx; x < w - mx; x++) if (m[x, y]) rowP[y]++;
    int split = MinAt(rowP, (int)(h * .35), (int)(h * .7));
    // search windows for the two cuts per row, as fractions of width
    var win = new[] { new[] { .22, .45, .55, .78 }, new[] { .2, .42, .42, .66 } };
    var bands = new[] { new[] { my, split }, new[] { split, h - my } };
    var res = new List<Rectangle>();
    for (int r = 0; r < 2; r++) {
      var band = bands[r]; var f = win[r];
      var colP = new int[w]; for (int x = mx; x < w - mx; x++) for (int y = band[0]; y < band[1]; y++) if (m[x, y]) colP[x]++;
      var cuts = new[] { mx, MinAt(colP, (int)(w * f[0]), (int)(w * f[1])), MinAt(colP, (int)(w * f[2]), (int)(w * f[3])), w - mx };
      for (int k = 0; k < 3; k++) {
        int x0 = int.MaxValue, x1 = -1, y0 = int.MaxValue, y1 = -1;
        for (int y = band[0]; y < band[1]; y++) for (int x = cuts[k]; x < cuts[k + 1]; x++) if (m[x, y]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return null;
        int pad = Math.Max(x1 - x0, y1 - y0) / 14;
        x0 = Math.Max(cuts[k], x0 - pad); x1 = Math.Min(cuts[k + 1], x1 + pad);
        y0 = Math.Max(band[0], y0 - pad); y1 = Math.Min(band[1], y1 + pad);
        res.Add(new Rectangle(x0 * S, y0 * S, (x1 - x0) * S, (y1 - y0) * S));
      }
    }
    return res.ToArray();
  }
}
'@
New-Item -ItemType Directory -Force $Out | Out-Null

$skins  = @{ dunkel = 'dark'; creme = 'light'; rot = 'red'; graphit = 'graphite'; mono = 'mono' }
$motifs = @{ 'vinyl' = 'vinyl'; 'badge' = 'badge'; 'website/hero' = 'hero'; 'website/comic' = 'comic' }
$names  = 'tee', 'hoodie', 'cap', 'shorts', 'socks', 'pad'
$jpg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$q = New-Object System.Drawing.Imaging.EncoderParameters 1
$q.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L

function Save-Part($img, [System.Drawing.Rectangle]$r, [int]$max, [string]$path) {
  $k = [Math]::Min(1.0, $max / [Math]::Max($r.Width, $r.Height))
  $bmp = New-Object System.Drawing.Bitmap ([int]($r.Width * $k)), ([int]($r.Height * $k))
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height), $r, 'Pixel')
  $bmp.Save($path, $jpg, $q); $g.Dispose(); $bmp.Dispose()
}

foreach ($m in $motifs.Keys) { foreach ($s in $skins.Keys) {
  $dir, $name = if ($m -like 'website/*') { 'website', $m.Split('/')[1] } else { '.', $m }
  $file = Join-Path $Src "$dir/$s-$name.png"
  if (-not (Test-Path $file)) { Write-Warning "fehlt: $file"; continue }
  $img = New-Object System.Drawing.Bitmap $file
  $base = Join-Path $Out "$($motifs[$m])-$($skins[$s])"
  Save-Part $img (New-Object System.Drawing.Rectangle 0, 0, $img.Width, $img.Height) 1400 "$base.jpg"
  $rects = [Seg]::Find($img)
  if (-not $rects) { Write-Warning "keine 6 Produkte erkannt: $file"; $img.Dispose(); continue }
  for ($i = 0; $i -lt 6; $i++) { Save-Part $img $rects[$i] 640 "$base-$($names[$i]).jpg" }
  "$base " + ($rects | ForEach-Object { "$($_.X),$($_.Y),$($_.Width)x$($_.Height)" }) -join ' '
  $img.Dispose()
}}
