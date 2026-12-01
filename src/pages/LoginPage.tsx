import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { DEMO_CODE, maskIdentifier, safeNext } from '../lib/auth'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'
import type { AuthMethod } from '../types'

export function LoginPage() {
  const { me, account, login, logout } = useOrbit()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [method, setMethod] = useState<AuthMethod>('phone')
  const [identifier, setIdentifier] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  usePageTitle('登录')

  const submit = () => {
    const result = login(identifier, method, code)
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate(safeNext(params.get('next')), { replace: true })
  }

  if (me) {
    return (
      <div className="px-4 pb-8 pt-4 lg:px-6 lg:pt-6">
        <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">
          已登录
        </h1>
        <p className="mt-2 text-[17px] text-[#1c1c1e]">
          {me.name}
          {account ? ` · ${maskIdentifier(account.identifier, account.method)}` : ''}
        </p>
        <div className="mt-4 flex gap-2">
          <Link to="/me" className="btn-stage inline-flex items-center px-5 text-[15px] font-semibold">
            去我的
          </Link>
          <button type="button" onClick={logout} className="btn-stage-ghost px-5 text-[15px]">
            退出
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pb-8 pt-4 lg:px-6 lg:pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)] lg:text-[34px]">
        登录
      </h1>
      <p className="mt-1 text-[15px] leading-6 text-[var(--color-stage-muted)]">
        用手机号或邮箱进入。没有账号时，验证通过会直接注册。
      </p>

      <div className="mt-4 rounded-2xl border border-[#d0d0d0] bg-white px-4 py-4 text-center shadow-[inset_0_1px_0_#fff]">
        <div className="text-[12px] text-[var(--color-stage-muted)]">演示验证码</div>
        <div
          data-testid="demo-code"
          className="mt-1 text-[28px] font-semibold tracking-[0.28em] text-[#1c1c1e]"
        >
          {DEMO_CODE}
        </div>
        <p className="mt-2 text-[13px] leading-6 text-[var(--color-stage-muted)]">
          不会发送短信或邮件，也不收集身份证或支付信息。输入这 6 位即可进入。
        </p>
      </div>

      <div className="mt-4 inline-flex rounded-xl border border-[#d0d0d0] bg-[#ececec] p-1">
        {(
          [
            { id: 'phone', label: '手机号' },
            { id: 'email', label: '邮箱' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setMethod(item.id)
              setError(null)
            }}
            className={`min-h-11 rounded-lg px-4 text-[15px] font-medium ${
              method === item.id ? 'bg-white text-[#111] shadow-sm' : 'text-[#666]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <label className="block text-[13px] text-[var(--color-stage-muted)]">
          {method === 'phone' ? '手机号' : '邮箱'}
          <input
            data-testid="login-identifier"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            inputMode={method === 'phone' ? 'numeric' : 'email'}
            autoComplete={method === 'phone' ? 'tel' : 'email'}
            placeholder={method === 'phone' ? '11 位手机号' : 'name@example.com'}
            className="mt-1 w-full rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] text-[#1c1c1e] outline-none placeholder:text-[#8e8e93] focus:border-[#888]"
          />
        </label>
        <label className="block text-[13px] text-[var(--color-stage-muted)]">
          验证码
          <input
            data-testid="login-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="输入 000000"
            className="mt-1 w-full rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] tracking-[0.2em] text-[#1c1c1e] outline-none placeholder:tracking-normal placeholder:text-[#8e8e93] focus:border-[#888]"
          />
        </label>
        {error && (
          <p className="rounded-2xl border border-[#ccc] bg-[#f3f3f3] px-3 py-2 text-[15px] text-[#1c1c1e]">
            {error}
          </p>
        )}
        <button
          type="submit"
          data-testid="login-submit"
          className="btn-stage w-full text-[17px] font-semibold"
        >
          进入星环
        </button>
      </form>
      <p className="mt-4 text-[13px] leading-6 text-[var(--color-stage-muted)]">
        未登录仍可浏览首页和社区。发帖、评论、点赞、加入、私聊和改资料会来到这里。
        <Link to="/" className="ml-1 text-[#1c1c1e] underline">
          先去逛逛
        </Link>
      </p>
    </div>
  )
}
