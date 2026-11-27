import React, { useState } from 'react';
import { Smartphone, Download, CheckCircle2, X, Tablet, QrCode, Sparkles, Copy, ExternalLink, ShieldCheck } from 'lucide-react';

interface AndroidInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  onInstall: () => Promise<boolean>;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  onInstall,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'instant' | 'apk'>('instant');

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://ais-pre-n63crsg2yvtjjxci2gsqko-946271645006.europe-west2.run.app';

  const handleCopyLink = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-2 border-emerald-500/50 p-5 sm:p-6 shadow-2xl shadow-emerald-950/60 max-h-[92vh] overflow-y-auto text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-lg shadow-emerald-900/50">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-1.5">
                <span>Android App Installation</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold">
                  Android 10+
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Install Hungry Snake on Android Phone or Tablet
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 gap-2 my-3 p-1 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('instant')}
            className={`py-2 px-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'instant'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Tap Install (WebAPK)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('apk')}
            className={`py-2 px-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'apk'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Standalone APK Build</span>
          </button>
        </div>

        {/* Tab 1: Instant Install (Android WebAPK) */}
        {activeTab === 'instant' && (
          <div className="flex flex-col gap-3.5 text-xs">
            {/* Status Card */}
            <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-300 text-xs sm:text-sm">
                  {isInstalled
                    ? 'App is already installed on this device!'
                    : 'Native Android WebAPK Package Ready'}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                  Compatible with <strong>Android 10, 11, 12, 13, 14, and 15</strong>. Installs as a native Android app in your App Drawer and Home Screen with offline play, full hardware acceleration, and S Pen / stylus steering.
                </p>
              </div>
            </div>

            {/* Direct Install CTA Button */}
            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={async () => {
                  await onInstall();
                }}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-600 hover:from-emerald-500 hover:to-green-400 active:scale-98 text-white font-black text-sm uppercase tracking-wider transition-all shadow-xl shadow-emerald-900/50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                <span>Install Hungry Snake on this Device</span>
              </button>
            )}

            {/* Step-by-Step for Phone & Tablet */}
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3.5">
              <h3 className="font-black text-slate-200 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Tablet className="w-3.5 h-3.5 text-amber-400" />
                <span>How to Install on Mobile or Tablet:</span>
              </h3>
              <ol className="space-y-2 text-slate-300 pl-4 list-decimal marker:text-emerald-400 marker:font-bold">
                <li>
                  Open this game URL on your Android device in <strong>Chrome</strong>, <strong>Samsung Internet</strong>, or <strong>Edge</strong>.
                </li>
                <li>
                  Tap the <strong className="text-emerald-300">&ldquo;Install App&rdquo;</strong> prompt banner, or tap the browser menu (<strong>⋮</strong> three dots in top-right) and select <strong className="text-emerald-300">&ldquo;Install app&rdquo;</strong> (or <strong className="text-emerald-300">&ldquo;Add to Home screen&rdquo;</strong>).
                </li>
                <li>
                  Confirm <strong className="text-white">&ldquo;Install&rdquo;</strong>. Android mints the native WebAPK package and places the Hungry Snake icon into your App Drawer.
                </li>
                <li>
                  Launch from your home screen: the game runs in <strong>full-screen standalone native mode</strong> with 100% offline capability!
                </li>
              </ol>
            </div>

            {/* Share / Copy URL for Mobile Testing */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2">
              <div className="truncate text-[11px] text-slate-400">
                <span className="block text-[10px] text-slate-500 uppercase font-bold">App URL for Mobile:</span>
                <span className="text-slate-300 font-mono truncate block">{currentUrl}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Standalone APK Build (Capacitor / Android Studio) */}
        {activeTab === 'apk' && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/30">
              <h3 className="font-bold text-amber-300 text-xs sm:text-sm flex items-center gap-1.5">
                <Download className="w-4 h-4" />
                <span>Build Standalone APK (.apk) File</span>
              </h3>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                Hungry Snake is fully configured with <strong>Capacitor Android</strong> (<code className="text-amber-200 font-mono">minSdkVersion: 29</code> for Android 10+). You can export and compile a standalone signed or debug <code className="text-amber-200 font-mono">.apk</code> file in Android Studio with 3 simple commands:
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] text-slate-300 space-y-2 overflow-x-auto">
              <p className="text-slate-500 font-sans font-bold text-[10px] uppercase">Terminal Commands to generate .apk:</p>
              <div className="p-2 rounded-xl bg-black/60 text-emerald-400">
                # 1. Build the web distribution<br />
                npm run build<br /><br />
                # 2. Sync to Android project<br />
                npx cap sync android<br /><br />
                # 3. Build standalone debug APK<br />
                cd android &amp;&amp; ./gradlew assembleDebug
              </div>
              <p className="text-[10px] text-slate-400 font-sans">
                The generated APK will be at: <code className="text-amber-300 font-mono">android/app/build/outputs/apk/debug/app-debug.apk</code>, ready to install on any Android 10+ phone or tablet via ADB or sideloading!
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400">
              <strong className="text-slate-200">Device Compatibility:</strong>
              <ul className="mt-1 space-y-0.5 list-disc pl-4 text-[10px]">
                <li>Operating System: Android 10 (Q), 11 (R), 12 (S), 13 (Tiramisu), 14 (UpsideDownCake), 15 (VanillaIceCream)+</li>
                <li>Architectures: arm64-v8a, armeabi-v7a, x86_64</li>
                <li>Display: Responsive portrait &amp; landscape on phones and tablets</li>
                <li>Input: Touch, Stylus, Apple Pencil, and Samsung S Pen</li>
              </ul>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[10px] text-slate-500">
            Hungry Snake &bull; V1.5.0 Android Edition
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
