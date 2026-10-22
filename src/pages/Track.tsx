import { Droplet, Recycle, Zap } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageHeader, Segmented } from '../components/ui'
import { useApp } from '../store'
import Electricity from './track/Electricity'
import Recycling from './track/Recycling'
import Water from './track/Water'

type Kind = 'recycling' | 'electricity' | 'water'
const KINDS: Kind[] = ['recycling', 'electricity', 'water']

export default function Track() {
  const { kind } = useParams<{ kind: Kind }>()
  const navigate = useNavigate()
  const { t } = useApp()

  if (!kind || !KINDS.includes(kind)) return <Navigate to="/track/recycling" replace />

  return (
    <div>
      <PageHeader title={t(`track.${kind}`)} subtitle={t('common.demoData')} />
      <Segmented<Kind>
        label={t('nav.track')}
        value={kind}
        onChange={(k) => navigate(`/track/${k}`, { replace: true })}
        options={[
          { value: 'recycling', label: t('track.recycling'), icon: <Recycle size={16} /> },
          { value: 'electricity', label: t('track.electricity'), icon: <Zap size={16} /> },
          { value: 'water', label: t('track.water'), icon: <Droplet size={16} /> },
        ]}
      />
      {kind === 'recycling' && <Recycling />}
      {kind === 'electricity' && <Electricity />}
      {kind === 'water' && <Water />}
    </div>
  )
}
