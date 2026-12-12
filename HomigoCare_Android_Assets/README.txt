HOMIGO CARE - Android assets
============================
res/                       -> copy contents into app/src/main/res/ (merge folders)
  mipmap-*/ic_launcher.png, ic_launcher_round.png   legacy launcher icons (48/72/96/144/192 px, white bg)
  mipmap-*/ic_launcher_foreground.png               adaptive icon foreground (108dp: 108/162/216/324/432 px, transparent, logo inside safe zone)
  mipmap-*/ic_launcher_monochrome.png               Android 13+ themed icon
  mipmap-anydpi-v26/ic_launcher(.xml,_round.xml)    adaptive icon definition (white background)
  values/ic_launcher_background.xml                 launcher bg colour #FFFFFF
  values/homigo_colors.xml                          brand colours (teal #0D5C6A, orange #F97E4E)
  drawable-nodpi/  homigo_logo, homigo_wordmark, homigo_tagline, homigo_logo_stacked, homigo_logo_horizontal  (transparent PNG, use inside app)
  drawable-*dpi/   homigo_logo_icon.png  (96dp base, transparent, all densities)
PlayStore/ic_launcher_512.png -> Google Play Console hi-res icon (512x512)

AndroidManifest.xml:
  android:icon="@mipmap/ic_launcher"
  android:roundIcon="@mipmap/ic_launcher_round"

In-app usage:  android:src="@drawable/homigo_logo_icon"   or   @drawable/homigo_logo_stacked (splash/login)
