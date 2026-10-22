import { Cpu, CupSoda, Droplets, FileText, Milk, Wine } from 'lucide-react'
import type { Material } from '../types'
import { IconChip } from './ui'

const ICONS: Record<Material, React.ReactNode> = {
  paper: <FileText size={20} />,
  plastic: <Milk size={20} />,
  metal: <CupSoda size={20} />,
  glass: <Wine size={20} />,
  ewaste: <Cpu size={20} />,
  oil: <Droplets size={20} />,
}

export function MaterialIcon({ material }: { material: Material }) {
  return <IconChip tone="leaf">{ICONS[material]}</IconChip>
}
