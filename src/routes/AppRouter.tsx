import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  Building2,
  History,
  Route as RouteIcon,
  Shield,
  Truck,
  Users,
  UserRound,
} from 'lucide-react'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { useAuth } from '../hooks/useAuth'
import { AppLayout } from '../layouts/AppLayout'
import { DashboardPage } from '../pages/DashboardPage'
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage'
import { FreightSimulatePage } from '../pages/FreightSimulatePage'
import { LoginPage } from '../pages/LoginPage'
import { ModulePlaceholderPage } from '../pages/ModulePlaceholderPage'
import { ResetPasswordPage } from '../pages/ResetPasswordPage'
import { TollPlazasPage } from '../pages/TollPlazasPage'

function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (user?.role !== 'administrador') {
    return <Navigate to="/" replace />
  }
  return children
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
        <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route
              path="/clientes"
              element={
                <ModulePlaceholderPage
                  title="Clientes"
                  description="Cadastro e gestão de clientes com CPF/CNPJ, endereço e contatos."
                  icon={Users}
                />
              }
            />
            <Route
              path="/transportadoras"
              element={
                <ModulePlaceholderPage
                  title="Transportadoras"
                  description="Gestão de transportadoras parceiras e seus dados comerciais."
                  icon={Building2}
                />
              }
            />
            <Route
              path="/motoristas"
              element={
                <ModulePlaceholderPage
                  title="Motoristas"
                  description="Controle de motoristas, CNH e dados de contato."
                  icon={UserRound}
                />
              }
            />
            <Route
              path="/veiculos"
              element={
                <ModulePlaceholderPage
                  title="Veículos"
                  description="Frota, capacidade, consumo e identificação por placa."
                  icon={Truck}
                />
              }
            />
            <Route
              path="/rotas"
              element={
                <ModulePlaceholderPage
                  title="Rotas"
                  description="Origem, destino, paradas intermediárias e mapa interativo."
                  icon={RouteIcon}
                />
              }
            />
            <Route path="/fretes" element={<FreightSimulatePage />} />
            <Route
              path="/pedagios"
              element={
                <AdminOnly>
                  <TollPlazasPage />
                </AdminOnly>
              }
            />
            <Route
              path="/usuarios"
              element={
                <AdminOnly>
                  <ModulePlaceholderPage
                    title="Usuários"
                    description="Gestão de contas Administrador e Operador."
                    icon={Shield}
                  />
                </AdminOnly>
              }
            />
            <Route
              path="/historico"
              element={
                <ModulePlaceholderPage
                  title="Histórico"
                  description="Registro de ações e eventos relevantes do sistema."
                  icon={History}
                />
              }
            />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
