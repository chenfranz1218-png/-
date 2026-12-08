import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  RefreshCw,
  SkipForward,
  Sparkles,
  VideoOff,
} from 'lucide-react';
import { soundFx } from '../utils/sound';
import { DEFAULT_PLAYER_AVATAR } from '../utils/storage';
import { AvatarFrame } from './AvatarFrame';

interface PhotoBoothViewProps {
  savedAvatarDataUrl: string | null;
  soundEnabled: boolean;
  onCaptureComplete: (avatarDataUrl: string, persistToStorage: boolean) => void;
  onSkipWithDefault: () => void;
  onUseSavedAvatar: () => void;
  onBackToLobby: () => void;
}

type BoothStatus = 'INITIALIZING' | 'COUNTDOWN' | 'CAPTURED' | 'ERROR';

export function PhotoBoothView({
  savedAvatarDataUrl,
  soundEnabled,
  onCaptureComplete,
  onSkipWithDefault,
  onUseSavedAvatar,
  onBackToLobby,
}: PhotoBoothViewProps) {
  const [countdownSetting, setCountdownSetting] = useState<3 | 5>(3);
  const [secondsLeft, setSecondsLeft] = useState<number>(3);
  const [status, setStatus] = useState<BoothStatus>('INITIALIZING');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [showFlash, setShowFlash] = useState(false);
  const [persistToStorage, setPersistToStorage] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const persistRef = useRef(persistToStorage);
  const mountedRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    persistRef.current = persistToStorage;
  }, [persistToStorage]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (initialSeconds: 3 | 5) => {
      stopCameraStream();
      setCapturedUrl(null);
      setErrorMessage('');
      setStatus('INITIALIZING');
      setSecondsLeft(initialSeconds);

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setErrorMessage('目前瀏覽器不支援攝影機擷取功能，或受限於非安全連線環境。');
        setStatus('ERROR');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 640 },
          },
          audio: false,
        });

        if (!mountedRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setSecondsLeft(initialSeconds);
        setStatus('COUNTDOWN');
      } catch (err) {
        if (!mountedRef.current) return;
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setErrorMessage('你已拒絕攝影機存取權限，可改用預設頭像直接開始對戰，或在瀏覽器網址列重新授權。');
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setErrorMessage('偵測不到可用的攝影機裝置，請使用預設頭像直接開始遊戲。');
        } else {
          setErrorMessage('無法啟動攝影機（可能被其他程式佔用或環境受限），請改用預設頭像繼續。');
        }
        setStatus('ERROR');
      }
    },
    [stopCameraStream]
  );

  // Initialize camera on mount & clean up on unmount
  useEffect(() => {
    mountedRef.current = true;
    startCamera(3);
    return () => {
      mountedRef.current = false;
      stopCameraStream();
    };
  }, [startCamera, stopCameraStream]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;

    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;

    const canvas = document.createElement('canvas');
    const outputSize = 320;
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Mirror horizontally to match preview orientation
      ctx.translate(outputSize, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, sx, sy, side, side, 0, 0, outputSize, outputSize);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    // Trigger white shutter flash + sound + immediately turn off camera hardware
    soundFx.shutter(soundEnabledRef.current);
    setShowFlash(true);
    window.setTimeout(() => setShowFlash(false), 380);

    stopCameraStream();
    setCapturedUrl(dataUrl);
    setStatus('CAPTURED');
  }, [stopCameraStream]);

  // Countdown tick effect
  useEffect(() => {
    if (status !== 'COUNTDOWN') return;

    if (secondsLeft <= 0) {
      capturePhoto();
      return;
    }

    soundFx.tick(soundEnabledRef.current);
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [status, secondsLeft, capturePhoto]);

  // Auto-proceed briefly after showing captured photo (unless user clicks retake)
  useEffect(() => {
    if (status !== 'CAPTURED' || !capturedUrl) return;
    const timer = window.setTimeout(() => {
      onCaptureComplete(capturedUrl, persistRef.current);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [status, capturedUrl, onCaptureComplete]);

  const handleSwitchDuration = (sec: 3 | 5) => {
    soundFx.click(soundEnabledRef.current);
    setCountdownSetting(sec);
    if (status === 'COUNTDOWN') {
      setSecondsLeft(sec);
    }
  };

  const handleRetake = () => {
    soundFx.click(soundEnabledRef.current);
    startCamera(countdownSetting);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl xianxia-scroll-card rounded-2xl border border-teal-500/30 p-5 sm:p-8 space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onBackToLobby();
            }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回大廳</span>
          </button>

          <span className="font-mono-nums text-xs text-teal-300 font-semibold">
            問道台・靈影拍貼陣
          </span>
        </div>

        {/* Title & Prompt */}
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {status === 'CAPTURED'
              ? '靈影凝聚完成！準備迎戰峰虛子'
              : status === 'ERROR'
              ? '攝影機無法開啟'
              : '😄 請對鏡頭微笑！'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {status === 'CAPTURED'
              ? '已自動關閉鏡頭，這張大頭照將顯示於問道對戰與結算卷軸'
              : status === 'ERROR'
              ? '別擔心，你隨時可以使用預設頭像或重試鏡頭權限'
              : '拍一張專屬你的修士大頭照，拍完後將自動關閉攝影機'}
          </p>
        </div>

        {/* Viewfinder Frame */}
        <div className="relative mx-auto w-64 h-64 sm:w-72 sm:h-72 rounded-full overflow-hidden bg-slate-950 border-2 border-teal-400/70 shadow-[0_0_34px_rgba(45,212,191,0.22)] flex items-center justify-center">
          {/* Live Mirrored Video */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover -scale-x-100 ${
              status === 'COUNTDOWN' || status === 'INITIALIZING' ? 'block' : 'hidden'
            }`}
          />

          {/* Captured Preview */}
          {status === 'CAPTURED' && capturedUrl && (
            <img
              src={capturedUrl}
              alt="剛拍好的玩家頭像"
              className="w-full h-full object-cover"
            />
          )}

          {/* Error Fallback Preview */}
          {status === 'ERROR' && (
            <div className="p-6 text-center space-y-3">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center text-rose-400">
                <VideoOff className="w-7 h-7" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {/* Initializing Overlay */}
          {status === 'INITIALIZING' && (
            <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center gap-2 text-cyan-300">
              <Camera className="w-8 h-8 animate-pulse" />
              <span className="text-xs font-medium">正在啟動攝影機...</span>
            </div>
          )}

          {/* Circular Guide Overlay & Corner Brackets during live preview */}
          {(status === 'COUNTDOWN' || status === 'INITIALIZING') && (
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute inset-4 rounded-full border-2 border-dashed border-cyan-300/45" />
              <span className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-amber-300 rounded-tl-md" />
              <span className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-amber-300 rounded-tr-md" />
              <span className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-amber-300 rounded-bl-md" />
              <span className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-amber-300 rounded-br-md" />
            </div>
          )}

          {/* Big Countdown Number Overlay */}
          {status === 'COUNTDOWN' && secondsLeft > 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span
                key={secondsLeft}
                className="font-mono-nums text-7xl sm:text-8xl font-extrabold text-amber-300 drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
              >
                {secondsLeft}
              </span>
            </div>
          )}

          {/* White Shutter Flash */}
          {showFlash && (
            <div className="pointer-events-none absolute inset-0 bg-white animate-shutter-flash" />
          )}
        </div>

        {/* Controls Section */}
        {status === 'COUNTDOWN' && (
          <div className="space-y-4">
            {/* 3s / 5s Switcher + Immediate Capture */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => handleSwitchDuration(3)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    countdownSetting === 3
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  3 秒倒數
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchDuration(5)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    countdownSetting === 5
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  5 秒倒數
                </button>
              </div>

              <button
                type="button"
                onClick={capturePhoto}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>立即快門</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {savedAvatarDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    onUseSavedAvatar();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs sm:text-sm font-semibold border border-slate-700 inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>沿用上次拍好的頭像</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onSkipWithDefault();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-medium border border-slate-700/80 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                <span>跳過改用預設頭像</span>
              </button>
            </div>
          </div>
        )}

        {status === 'CAPTURED' && capturedUrl && (
          <div className="space-y-4">
            <label className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={persistToStorage}
                onChange={(e) => setPersistToStorage(e.target.checked)}
                className="w-4 h-4 rounded accent-cyan-400"
              />
              <span>將這張大頭照保存至本機（重新整理後仍保留）</span>
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onCaptureComplete(capturedUrl, persistToStorage)}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-105 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>確認並立即配對</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>重新拍照</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onSkipWithDefault();
                }}
                className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-medium text-sm border border-slate-800 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                <span>跳過改用預設頭像</span>
              </button>
            </div>
          </div>
        )}

        {status === 'ERROR' && (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3 rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 max-w-md mx-auto">
              <AvatarFrame
                src={savedAvatarDataUrl ?? DEFAULT_PLAYER_AVATAR}
                alt="預設玩家頭像"
                variant="player"
                className="w-12 h-12"
              />
              <div className="text-left text-xs text-slate-300">
                <div className="font-semibold text-white">備援頭像已就緒</div>
                <div className="text-slate-400 mt-0.5">
                  可直接以系統頭像進入對戰，不影響積分與升級
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onSkipWithDefault();
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-105 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>使用預設頭像並開始遊戲</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>重試開啟鏡頭</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
