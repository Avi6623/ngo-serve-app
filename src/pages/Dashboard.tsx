import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, clearSavedAuth, getSavedAuth } from "@/lib/api";

const COLORS = ["#12b886", "#22c55e", "#14b8a6", "#0ea5e9"];

const Dashboard = () => {
  const navigate = useNavigate();
  const auth = getSavedAuth();
  const token = auth?.token || "";

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("operations");

  const [campaignForm, setCampaignForm] = useState({ title: "", description: "", goalAmount: "", organizationId: "", location: "", eventDate: "" });
  const [organizationForm, setOrganizationForm] = useState({ name: "", city: "", focusArea: "", description: "" });
  const [eventForm, setEventForm] = useState({ title: "", organizationId: "", location: "", eventDate: "", campaignId: "", executionPlan: "" });
  const [caseForm, setCaseForm] = useState({ title: "", beneficiaryName: "", assignedVolunteerId: "" });

  const totalDonationAmount = useMemo(() => donations.reduce((sum, item) => sum + Number(item.amount || 0), 0), [donations]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [campaignList, volunteerList, donationList, caseList, eventList, orgList, notificationList, analyticsOverview] = await Promise.all([
        api.campaigns.list(),
        api.volunteers.list(),
        api.donations.list(),
        api.cases.list(),
        api.events.list(),
        api.organizations.list(),
        api.notifications.list("admin"),
        api.analytics.overview(),
      ]);

      setCampaigns(campaignList);
      setVolunteers(volunteerList);
      setDonations(donationList);
      setCases(caseList);
      setEvents(eventList);
      setOrganizations(orgList);
      setNotifications(notificationList);
      setAnalytics(analyticsOverview);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auth) {
      navigate("/login");
      return;
    }
    loadData();
  }, []);

  const onLogout = () => {
    clearSavedAuth();
    navigate("/login");
  };

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.organizations.create(organizationForm, token);
      setOrganizationForm({ name: "", city: "", focusArea: "", description: "" });
      setMessage("Organization created");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to create organization");
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.campaigns.create({ ...campaignForm, goalAmount: Number(campaignForm.goalAmount) }, token);
      setCampaignForm({ title: "", description: "", goalAmount: "", organizationId: "", location: "", eventDate: "" });
      setMessage("Campaign created");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to create campaign");
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.events.create(eventForm, token);
      setEventForm({ title: "", organizationId: "", location: "", eventDate: "", campaignId: "", executionPlan: "" });
      setMessage("Event created");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to create event");
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.cases.create(caseForm, token);
      setCaseForm({ title: "", beneficiaryName: "", assignedVolunteerId: "" });
      setMessage("Case created");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to create case");
    }
  };

  const approveVolunteer = async (id: string) => {
    try {
      await api.volunteers.approve(id, token);
      setMessage("Volunteer approved");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to approve volunteer");
    }
  };

  const rejectVolunteer = async (id: string) => {
    try {
      await api.volunteers.reject(id, token);
      setMessage("Volunteer rejected");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to reject volunteer");
    }
  };

  const updateCaseStatus = async (id: string, status: string) => {
    try {
      await api.cases.updateStatus(id, { status }, token);
      setMessage("Case updated");
      loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to update case");
    }
  };

  if (loading) return <div className="min-h-screen p-8">Loading NGOServe dashboard...</div>;

  const barData = [
    { name: "Campaigns", value: campaigns.length },
    { name: "Volunteers", value: volunteers.length },
    { name: "Events", value: events.length },
    { name: "Cases", value: cases.length },
  ];

  const pieData = [
    { name: "Open", value: analytics?.distribution?.cases?.open || 0 },
    { name: "In Progress", value: analytics?.distribution?.cases?.inProgress || 0 },
    { name: "Resolved", value: analytics?.distribution?.cases?.resolved || 0 },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle flex">
      <aside className="w-72 hidden lg:block border-r border-border bg-background/70 backdrop-blur-sm p-5">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold">N</div>
          <div>
            <p className="font-bold">NGOServe</p>
            <p className="text-xs text-muted-foreground">Management Console</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <button
            className="p-2 rounded-md w-full text-left bg-accent"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Overview
          </button>
          <button
            className={`p-2 rounded-md w-full text-left ${activeTab === "operations" ? "bg-accent" : "hover:bg-accent/60"}`}
            onClick={() => setActiveTab("operations")}
          >
            Operations
          </button>
          <button
            className={`p-2 rounded-md w-full text-left ${activeTab === "events" ? "bg-accent" : "hover:bg-accent/60"}`}
            onClick={() => setActiveTab("events")}
          >
            Events
          </button>
          <button
            className={`p-2 rounded-md w-full text-left ${activeTab === "volunteers" ? "bg-accent" : "hover:bg-accent/60"}`}
            onClick={() => setActiveTab("volunteers")}
          >
            Volunteers
          </button>
          <button
            className={`p-2 rounded-md w-full text-left ${activeTab === "notifications" ? "bg-accent" : "hover:bg-accent/60"}`}
            onClick={() => setActiveTab("notifications")}
          >
            Notifications
          </button>
          <button
            className="p-2 rounded-md w-full text-left hover:bg-accent/60"
            onClick={() => document.getElementById("analytics-section")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            Analytics
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-7 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">NGOServe Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Campaign, volunteers, cases, events and alerts in one place</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge>{auth?.user.name}</Badge>
            <Button variant="outline" onClick={loadData}>Refresh</Button>
            <Button variant="outline" onClick={onLogout}>Logout</Button>
          </div>
        </header>

        {message && <p className="text-sm text-primary">{message}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Campaigns</p><p className="text-3xl font-bold text-primary">{campaigns.length}</p></CardContent></Card>
          <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Donations</p><p className="text-3xl font-bold text-primary">₹{totalDonationAmount.toLocaleString("en-IN")}</p></CardContent></Card>
          <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Volunteers</p><p className="text-3xl font-bold text-primary">{volunteers.length}</p></CardContent></Card>
          <Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Active Cases</p><p className="text-3xl font-bold text-primary">{cases.filter((item) => item.status !== "resolved").length}</p></CardContent></Card>
        </div>

        <div id="analytics-section" className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <Card className="xl:col-span-2">
            <CardHeader><CardTitle>Impact Metrics</CardTitle><CardDescription>Program scale across operational modules</CardDescription></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Case Progress</CardTitle><CardDescription>Status distribution</CardDescription></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82}>
                    {pieData.map((entry, idx) => <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="operations">Operations</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="volunteers">Volunteers</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="operations" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader><CardTitle>Create Organization</CardTitle></CardHeader>
              <CardContent>
                <form className="space-y-2" onSubmit={handleCreateOrganization}>
                  <Input placeholder="Organization name" value={organizationForm.name} onChange={(e) => setOrganizationForm({ ...organizationForm, name: e.target.value })} required />
                  <Input placeholder="City" value={organizationForm.city} onChange={(e) => setOrganizationForm({ ...organizationForm, city: e.target.value })} required />
                  <Input placeholder="Focus area" value={organizationForm.focusArea} onChange={(e) => setOrganizationForm({ ...organizationForm, focusArea: e.target.value })} />
                  <Input placeholder="Description" value={organizationForm.description} onChange={(e) => setOrganizationForm({ ...organizationForm, description: e.target.value })} />
                  <Button className="w-full bg-gradient-primary">Save Organization</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Create Campaign</CardTitle></CardHeader>
              <CardContent>
                <form className="space-y-2" onSubmit={handleCreateCampaign}>
                  <Input placeholder="Campaign title" value={campaignForm.title} onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })} required />
                  <Input placeholder="Description" value={campaignForm.description} onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })} required />
                  <Input type="number" placeholder="Goal amount" value={campaignForm.goalAmount} onChange={(e) => setCampaignForm({ ...campaignForm, goalAmount: e.target.value })} required />
                  <select className="w-full border rounded-md p-2 bg-background" value={campaignForm.organizationId} onChange={(e) => setCampaignForm({ ...campaignForm, organizationId: e.target.value })}>
                    <option value="">Select organization</option>
                    {organizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
                  </select>
                  <Input placeholder="Location" value={campaignForm.location} onChange={(e) => setCampaignForm({ ...campaignForm, location: e.target.value })} />
                  <Input type="date" value={campaignForm.eventDate} onChange={(e) => setCampaignForm({ ...campaignForm, eventDate: e.target.value })} />
                  <Button className="w-full bg-gradient-primary">Launch Campaign</Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Create Case Assignment</CardTitle></CardHeader>
              <CardContent>
                <form className="grid md:grid-cols-4 gap-2" onSubmit={handleCreateCase}>
                  <Input placeholder="Case title" value={caseForm.title} onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })} required />
                  <Input placeholder="Beneficiary" value={caseForm.beneficiaryName} onChange={(e) => setCaseForm({ ...caseForm, beneficiaryName: e.target.value })} required />
                  <select className="w-full border rounded-md p-2 bg-background" value={caseForm.assignedVolunteerId} onChange={(e) => setCaseForm({ ...caseForm, assignedVolunteerId: e.target.value })}>
                    <option value="">Assign volunteer</option>
                    {volunteers.filter((item) => item.approved).map((vol) => <option key={vol.id} value={vol.id}>{vol.name}</option>)}
                  </select>
                  <Button className="bg-gradient-primary">Create Case</Button>
                </form>

                <div className="mt-4 space-y-2 max-h-48 overflow-auto">
                  {cases.map((item) => (
                    <div key={item.id} className="p-2 border rounded-md flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.beneficiaryName}</p>
                      </div>
                      <div className="flex gap-1">
                        <Badge variant="outline">{item.status}</Badge>
                        <Button size="sm" variant="outline" onClick={() => updateCaseStatus(item.id, "in_progress")}>Progress</Button>
                        <Button size="sm" variant="outline" onClick={() => updateCaseStatus(item.id, "resolved")}>Resolve</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader><CardTitle>Create Event</CardTitle></CardHeader>
              <CardContent>
                <form className="space-y-2" onSubmit={handleCreateEvent}>
                  <Input placeholder="Event title" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} required />
                  <select className="w-full border rounded-md p-2 bg-background" value={eventForm.organizationId} onChange={(e) => setEventForm({ ...eventForm, organizationId: e.target.value })} required>
                    <option value="">Select organization</option>
                    {organizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
                  </select>
                  <Input placeholder="Location" value={eventForm.location} onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })} required />
                  <Input type="date" value={eventForm.eventDate} onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })} required />
                  <select className="w-full border rounded-md p-2 bg-background" value={eventForm.campaignId} onChange={(e) => setEventForm({ ...eventForm, campaignId: e.target.value })}>
                    <option value="">Linked campaign (optional)</option>
                    {campaigns.map((cmp) => <option key={cmp.id} value={cmp.id}>{cmp.title}</option>)}
                  </select>
                  <Input placeholder="Execution plan" value={eventForm.executionPlan} onChange={(e) => setEventForm({ ...eventForm, executionPlan: e.target.value })} />
                  <Button className="w-full bg-gradient-primary">Create Event</Button>
                </form>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Upcoming Events</CardTitle></CardHeader>
              <CardContent className="space-y-2 max-h-[360px] overflow-auto">
                {events.map((evt) => {
                  const orgName = organizations.find((org) => org.id === evt.organizationId)?.name || "Unknown NGO";
                  return (
                    <div key={evt.id} className="p-3 border rounded-md space-y-1">
                      <p className="font-medium">{evt.title}</p>
                      <p className="text-xs text-muted-foreground">{orgName} • {evt.location}</p>
                      <p className="text-xs text-muted-foreground">Date: {evt.eventDate}</p>
                      <p className="text-xs text-muted-foreground">Participants: {evt.participants?.length || 0}</p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="volunteers">
            <Card>
              <CardHeader><CardTitle>Volunteer Approvals</CardTitle><CardDescription>Approve pending volunteers and assign quickly</CardDescription></CardHeader>
              <CardContent className="space-y-2 max-h-80 overflow-auto">
                {volunteers.map((vol) => (
                  <div key={vol.id} className="p-2 border rounded-md flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{vol.name}</p>
                      <p className="text-xs text-muted-foreground">{vol.email} • {vol.skills?.join(", ")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {vol.status === "rejected" && <Badge variant="destructive">Rejected</Badge>}
                      {vol.approved && vol.status !== "rejected" && <Badge>Approved</Badge>}
                      {!vol.approved && vol.status !== "rejected" && (
                        <>
                          <Button size="sm" onClick={() => approveVolunteer(vol.id)}>Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => rejectVolunteer(vol.id)}>Reject</Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader><CardTitle>Notification Center</CardTitle><CardDescription>Admin alerts from donations, events, volunteers and case updates</CardDescription></CardHeader>
              <CardContent className="space-y-2 max-h-80 overflow-auto">
                {notifications.map((item) => (
                  <div key={item.id} className="p-3 border rounded-md">
                    <p className="font-medium text-sm">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.message}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
