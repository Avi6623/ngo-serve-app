import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const Index = () => {
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    api.analytics.overview().then(setAnalytics).catch(() => null);
  }, []);

  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <Features />

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-bold">NGOServe Operations Snapshot</h2>
            <p className="text-muted-foreground mt-2">Internal management metrics for NGOs and volunteer managers</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Campaigns</p><p className="text-3xl font-bold text-primary">{analytics?.totals?.campaigns || 0}</p></CardContent></Card>
            <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Volunteers</p><p className="text-3xl font-bold text-primary">{analytics?.totals?.volunteers || 0}</p></CardContent></Card>
            <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Events</p><p className="text-3xl font-bold text-primary">{analytics?.totals?.events || 0}</p></CardContent></Card>
            <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Active Cases</p><p className="text-3xl font-bold text-primary">{analytics?.totals?.activeCases || 0}</p></CardContent></Card>
          </div>

          <Card className="shadow-elegant bg-gradient-accent">
            <CardHeader>
              <CardTitle>Ready for Full Control Panel</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 items-center justify-between">
              <p className="text-sm text-muted-foreground">Manage campaign lifecycles, approve volunteers, run events, track donations and case progress.</p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => (window.location.href = "/login")}>Login</Button>
                <Button className="bg-gradient-primary" onClick={() => (window.location.href = "/dashboard")}>Open Dashboard</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
