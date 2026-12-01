import { useState } from 'react'

const REASONS = ['垃圾或广告', '人身攻击', '与社区无关', '其他']

export function ReportDialog({
  title,
  onClose,
  onSubmit,
}: {
  title: string
  onClose: () => void
  onSubmit: (reason: string) => void
}) {
  const [reason, setReason] = useState(REASONS[0])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        className="w-full max-w-md rounded-3xl border border-[#d0d0d0] bg-[var(--color-stage)] p-5 text-[var(--color-stage-text)] shadow-2xl"
      >
        <h2 id="report-title" className="text-[20px] font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-[13px] leading-6 text-[var(--color-stage-muted)]">
          举报只保存在这台浏览器里，由演示管理员处理。
        </p>
        <div className="mt-4 space-y-2">
          {REASONS.map((item) => (
            <label
              key={item}
              className="flex min-h-11 items-center gap-3 rounded-2xl border border-[#ddd] bg-white px-3 text-[15px]"
            >
              <input
                type="radio"
                name="report-reason"
                checked={reason === item}
                onChange={() => setReason(item)}
              />
              {item}
            </label>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onClose} className="btn-stage-ghost flex-1 text-[15px]">
            取消
          </button>
          <button
            type="button"
            className="btn-stage flex-1 text-[15px] font-semibold"
            onClick={() => onSubmit(reason)}
          >
            提交举报
          </button>
        </div>
      </div>
    </div>
  )
}
