import { 
  Users, 
  UserCheck, 
  Clock, 
  CreditCard, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Phone,
  CheckSquare
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from './ui/card';
import { Button } from './ui/button';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { LeadStatusBadge } from './LeadStatusBadge';
import { motion } from 'motion/react';
import { Lead, Task, Payment } from '../types';
import { useAuth } from '../lib/AuthContext';

interface DashboardProps {
  leads: Lead[];
  tasks: Task[];
  payments: Payment[];
}

export function Dashboard({ leads, tasks, payments }: DashboardProps) {
  const { user } = useAuth();
  const convertedLeads = leads.filter(l => l.status === 'converted');
  const followUpLeads = leads.filter(l => l.status === 'follow-up');
  const pendingPayments = payments.filter(p => p.status === 'pending');
  const totalRevenue = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const stats = [
    { label: 'Total Leads', value: leads.length.toString(), icon: Users, change: '+0%', trend: 'up', color: 'blue' },
    { label: 'Converted', value: convertedLeads.length.toString(), icon: UserCheck, change: '+0%', trend: 'up', color: 'emerald' },
    { label: 'Follow-ups', value: followUpLeads.length.toString(), icon: Clock, change: '+0%', trend: 'up', color: 'amber' },
    { label: 'Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: TrendingUp, change: '+0%', trend: 'up', color: 'rose' },
  ];

  const recentLeads = leads.slice(0, 4);

  // Mock chart data based on real data if possible, or just use static for now
  const chartData = [
    { name: 'Jan', revenue: 0 },
    { name: 'Feb', revenue: 0 },
    { name: 'Mar', revenue: 0 },
    { name: 'Apr', revenue: totalRevenue },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {user?.displayName?.split(' ')[0] || 'Admin'}</h2>
        <p className="text-muted-foreground">Here's what's happening with your business today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-none shadow-xl shadow-shadow/5 overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-2xl bg-${stat.color}-500/10 text-${stat.color}-500 group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-medium ${stat.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {stat.change}
                    {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                  <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                </div>
              </CardContent>
              <div className={`h-1 w-full bg-${stat.color}-500/20`}>
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className={`h-full bg-${stat.color}-500`}
                />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 border-none shadow-xl shadow-shadow/5 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>Monthly revenue growth and lead acquisition</CardDescription>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl">View Report</Button>
          </CardHeader>
          <CardContent className="h-[350px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Leads */}
        <Card className="border-none shadow-xl shadow-shadow/5 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Leads</CardTitle>
              <CardDescription>Latest inquiries received</CardDescription>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentLeads.length > 0 ? recentLeads.map((lead, i) => (
                <motion.div 
                  key={lead.id} 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-xs">
                      {lead.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-sm font-semibold group-hover:text-primary transition-colors">{lead.name}</p>
                      <p className="text-xs text-muted-foreground">{lead.company}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <LeadStatusBadge status={lead.status as any} />
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(lead.lastContacted).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              )) : (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No leads yet.</p>
                </div>
              )}
            </div>
            <Button variant="outline" className="w-full mt-8 rounded-xl border-dashed">View All Leads</Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-xl shadow-shadow/5 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground overflow-hidden relative">
          <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Grow Your Business
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-primary-foreground/80 mb-6">You have {leads.filter(l => l.status === 'new').length} new leads this week. Reach out to them to increase your conversion rate.</p>
            <Button variant="secondary" className="w-full rounded-xl font-bold">Start Campaign</Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl shadow-shadow/5 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasks.filter(t => !t.completed).slice(0, 3).map((task, i) => (
              <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-background flex flex-col items-center justify-center border">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    {new Date(task.dueDate).toLocaleString('default', { month: 'short' })}
                  </span>
                  <span className="text-sm font-bold">
                    {new Date(task.dueDate).getDate()}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{task.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{task.priority} Priority</p>
                </div>
              </div>
            ))}
            {tasks.filter(t => !t.completed).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No upcoming tasks.</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl shadow-shadow/5 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Pending Payments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingPayments.slice(0, 3).map((payment) => (
              <div key={payment.id} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-sm flex-1">INV-{payment.invoiceNumber}</span>
                <span className="text-sm font-bold">₹{payment.amount.toLocaleString()}</span>
              </div>
            ))}
            {pendingPayments.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No pending payments.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

