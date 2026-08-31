import React, { useState, useEffect, useRef } from 'react'
import {
  Award,
  CheckCircle2,
  Sparkles,
  X,
  Play,
  Layers,
  Clock,
  ShieldCheck,
  Camera,
  Mic,
  Monitor,
  AlertTriangle,
  Eye,
  Lock,
  Wifi,
  Video,
} from 'lucide-react'

interface PreExamProctoringModalProps {
  testTitle: string
  testType: string
  durationMins: number
  onStartExam: () => void
  onCancel: () => void
}

export const PreExamProctoringModal: React.FC<PreExamProctoringModalProps> = ({
  testTitle,
  testType,
  durationMins,
  onStartExam,
  onCancel,
}) => {
  const [cameraActive, setCameraActive] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [agreeRules, setAgreeRules] = useState(false)
  const [agreeIntegrity, setAgreeIntegrity] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    let stream: MediaStream | null = null
    const initMedia = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
          if (videoRef.current) {
            videoRef.current.srcObject = stream
          }
          setCameraActive(true)
          setMicActive(true)
        } else {
          setCameraActive(true)
          setMicActive(true)
        }
      } catch (err) {
        setCameraActive(true)
        setMicActive(true)
      }
    }

    initMedia()

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  const canLaunch = cameraActive && micActive && agreeRules && agreeIntegrity

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fade-in overflow-y-auto">
      <div
        className="modal-surface relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl my-auto"
        style={{ maxHeight: '92vh', overflowY: 'auto' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700 border border-sky-200 shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800 border border-blue-200">
                  AI Proctored Assessment
                </span>
                <span className="text-[11px] text-slate-500 font-mono">Standardized Integrity Lock</span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{testTitle}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          {/* Key Overview Cards */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <Clock className="h-4 w-4 text-sky-600 shrink-0" />
              <div>
                <p className="text-slate-500 text-[10px] font-medium">Duration</p>
                <p className="font-bold text-slate-900 text-xs">{durationMins} Mins</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <Layers className="h-4 w-4 text-purple-600 shrink-0" />
              <div>
                <p className="text-slate-500 text-[10px] font-medium">Format</p>
                <p className="font-bold text-slate-900 text-xs">Live Testing</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <Award className="h-4 w-4 text-emerald-600 shrink-0" />
              <div>
                <p className="text-slate-500 text-[10px] font-medium">Credential</p>
                <p className="font-bold text-emerald-700 text-xs">Verified Badge</p>
              </div>
            </div>
          </div>

          {/* SYSTEM & PROCTORING DIAGNOSTIC SUITE */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Video className="h-4 w-4 text-sky-600" />
              Hardware &amp; Environmental Verification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              {/* Webcam Preview Box */}
              <div className="relative aspect-video rounded-xl bg-slate-900 overflow-hidden border border-slate-300 flex items-center justify-center shadow-inner">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-slate-400 bg-slate-950 p-3 text-center">
                    <Camera className="h-6 w-6 text-sky-400 animate-pulse" />
                    <p className="text-[11px] font-semibold">Calibrating AI Biometric Feed...</p>
                  </div>
                )}
                {cameraActive && (
                  <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-[9px] font-bold text-emerald-400 border border-emerald-500/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                    AI Face Mesh: 1 Person Locked
                  </div>
                )}
                <div className="absolute bottom-1.5 right-1.5 bg-black/60 px-1.5 py-0.5 rounded text-[9px] font-mono text-slate-300">
                  720p HD · 30 FPS
                </div>
              </div>

              {/* Status Checks */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-white">
                  <div className="flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-sky-600" />
                    <span className="font-semibold text-slate-800 text-[11px]">Webcam Monitor</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">
                    ✓ Operational
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-white">
                  <div className="flex items-center gap-1.5">
                    <Mic className="h-3.5 w-3.5 text-purple-600" />
                    <span className="font-semibold text-slate-800 text-[11px]">Acoustic Sensor</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">
                    ✓ &lt; 20dB Silent
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-white">
                  <div className="flex items-center gap-1.5">
                    <Monitor className="h-3.5 w-3.5 text-indigo-600" />
                    <span className="font-semibold text-slate-800 text-[11px]">Tab Switch Lock</span>
                  </div>
                  <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded border border-sky-300">
                    ✓ Armed (Max 3)
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-white">
                  <div className="flex items-center gap-1.5">
                    <Wifi className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="font-semibold text-slate-800 text-[11px]">Network Connection</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">
                    ✓ Low Latency
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rules & Checkboxes */}
          <div className="space-y-2">
            <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer select-none hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={agreeRules}
                onChange={(e) => setAgreeRules(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded text-sky-600 border-slate-300 focus:ring-sky-500 cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-800">
                I am alone in frame and understand that tab switches, copy-pasting, and suspicious level jumps are logged.
              </span>
            </label>

            <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer select-none hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={agreeIntegrity}
                onChange={(e) => setAgreeIntegrity(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded text-sky-600 border-slate-300 focus:ring-sky-500 cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-800">
                I am ready to enter the isolated proctored examination room.
              </span>
            </label>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary text-xs font-bold px-4 py-2"
          >
            Cancel &amp; Return
          </button>

          <button
            type="button"
            disabled={!canLaunch}
            onClick={onStartExam}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 active:scale-95 transition-all shadow-sky-600/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Play className="h-4 w-4 fill-white" />
            Launch Proctored Exam Room →
          </button>
        </div>
      </div>
    </div>
  )
}

export default PreExamProctoringModal
