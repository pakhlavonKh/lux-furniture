// src/pages/Account/AccountPage.tsx

import { useEffect, useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ShoppingCart, UserRound } from "lucide-react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Layout } from "@/components/layout/Layout"
import { useLanguage } from "@/contexts/useLanguageHook"
import { apiFetch } from "@/lib/api"
import { useUser } from "@/hooks/profileHooks"
import AccountHero from "./components/AccountHero"
import ProfileCard from "./components/ProfileCard"
import OrdersList from "./components/OrdersList"
import "./account.css"


interface Order {
  _id: string
  orderNumber: string
  orderStatus: string
  grandTotal: number
  createdAt: string
}

export default function AccountPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile")
  const token = localStorage.getItem("authToken")

  useEffect(() => {
    if (!token) navigate("/login", { replace: true })
  }, [token, navigate])

  useEffect(() => {
    const state = location.state as { tab?: string } | undefined
    if (state?.tab === "profile") {
      setActiveTab("profile")
    }
  }, [location])

  const { data: user, isLoading: userLoading, isFetching: userFetching, refetch: refetchUser } = useUser()

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () =>
      apiFetch<{ success: boolean; orders: Order[] }>("/api/orders/my"),
    enabled: !!token,
    retry: false,
  })

  if (!token || userLoading || ordersLoading) {
    return (
      <Layout>
        <div className="account-loading">
          <div className="account-loading-spinner" />
        </div>
      </Layout>
    )
  }

  const orders = ordersData?.orders ?? []

  // The token is there but the profile did not load (API down, network error, server error).
  // A 401 clears the token in apiFetch and the effect above sends the user to /login; for anything
  // else show a real page with a way forward instead of rendering nothing (a blank white screen).
  if (!user) {
    const signInAgain = () => {
      localStorage.removeItem("authToken")
      localStorage.removeItem("user")
      navigate("/login", { replace: true })
    }
    return (
      <Layout>
        <section className="mk-container mk-page-offset">
          <div className="cstate account-error" role="alert">
            <UserRound className="cstate__icon" aria-hidden="true" />
            <h1 className="account-error__title">{t("profile.loadFailed")}</h1>
            <p className="cstate__text">{t("account.loadFailedHint")}</p>
            <div className="account-error__actions">
              <button
                type="button"
                className="mk-btn mk-btn--primary"
                onClick={() => refetchUser()}
                disabled={userFetching}
              >
                {t("common.retry")}
              </button>
              <button type="button" className="mk-btn mk-btn--outline" onClick={signInAgain}>
                {t("account.logout")}
              </button>
            </div>
          </div>
        </section>
      </Layout>
    )
  }

  return (
    <Layout>

      {/* MAIN CONTENT */}
      <section className="account-main pt-28">
        <div className="account-container">
          {/* Action Buttons */}
          <div className="account-view-basket">
            <button
              onClick={() => navigate("/cart")}
              className="account-view-basket-btn"
            >
              <ShoppingCart className="account-view-basket-icon" />
              {t("account.viewBasket")}
            </button>
          </div>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "profile" | "orders")} className="account-tabs">
            {/* TAB NAVIGATION */}
            <TabsList className="account-tab-list" data-state={activeTab}>
              <TabsTrigger value="profile" className="account-tab-trigger">
                {t("account.profile")}
              </TabsTrigger>
              <TabsTrigger value="orders" className="account-tab-trigger">
                {t("account.orders")}
              </TabsTrigger>
            </TabsList>

            {/* TAB CONTENT */}
            <TabsContent value="profile" className="account-tab-content">
              <ProfileCard user={user} />
            </TabsContent>

            <TabsContent value="orders" className="account-tab-content">
              <OrdersList orders={orders} />
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  )
}