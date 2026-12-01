import { ArrowLeft } from '@phosphor-icons/react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { communityRules } from '../lib/rules'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'

export function RulesPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getCommunity } = useOrbit()
  const community = getCommunity(id)
  usePageTitle(community ? `${community.name}社区规范` : '社区规范')

  if (!community) {
    return (
      <EmptyState
        icon={<ArrowLeft size={26} />}
        title="社区不存在"
        description="返回社区页重新搜索。"
        action={
          <Link to="/communities" className="text-[15px] underline">
            回到社区
          </Link>
        }
      />
    )
  }

  const sections = communityRules(community.name)

  return (
    <div className="px-4 pb-8 pt-2 lg:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--color-stage-muted)]"
      >
        <ArrowLeft size={16} />
        返回
      </button>
      <h1 className="mt-2 text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">
        {community.name}社区规范
      </h1>
      <p className="mt-2 text-[15px] leading-6 text-[var(--color-stage-muted)]">
        {community.officialNote}
      </p>
      <div className="mt-5 space-y-5">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-[17px] font-semibold text-[#1c1c1e]">{section.title}</h2>
            <ul className="mt-2 space-y-2">
              {section.items.map((item) => (
                <li key={item} className="text-[17px] leading-7 text-[#2c2c2e]">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
