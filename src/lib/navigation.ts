import {
  Building2,
  Calculator,
  CircleDollarSign,
  History,
  LayoutDashboard,
  Route,
  Shield,
  Truck,
  Users,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
  adminOnly?: boolean
}

export const mainNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Clientes', href: '/clientes', icon: Users },
  { label: 'Transportadoras', href: '/transportadoras', icon: Building2 },
  { label: 'Motoristas', href: '/motoristas', icon: UserRound },
  { label: 'Veículos', href: '/veiculos', icon: Truck },
  { label: 'Rotas', href: '/rotas', icon: Route },
  { label: 'Simulação de Frete', href: '/fretes', icon: Calculator },
  { label: 'Praças de Pedágio', href: '/pedagios', icon: CircleDollarSign, adminOnly: true },
  { label: 'Usuários', href: '/usuarios', icon: Shield, adminOnly: true },
  { label: 'Histórico', href: '/historico', icon: History },
]

export function getBreadcrumbLabel(pathname: string): string {
  if (pathname === '/') return 'Dashboard'
  const item = mainNavItems.find((nav) => nav.href === pathname)
  return item?.label ?? 'Página'
}
