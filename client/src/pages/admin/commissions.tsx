import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, TrendingUp, Users, ShoppingCart, BookOpen, Calendar, Download, Filter } from "lucide-react";

export default function AdminCommissions() {
  const { data: commissionStats, isLoading } = useQuery({
    queryKey: ["/api/admin/commission-stats"],
  });

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/admin/dashboard"],
  });

  const commissionBreakdown = [
    {
      category: "Course Enrollments",
      rate: "12%",
      color: "bg-blue-500",
      icon: BookOpen,
      revenue: commissionStats?.enrollments?.totalRevenue || 0,
      commission: commissionStats?.enrollments?.commissionEarned || 0,
      count: commissionStats?.enrollments?.totalEnrollments || 0,
      description: "Commission from course enrollments",
    },
    {
      category: "Baker Orders",
      rate: "8%",
      color: "bg-orange-500",
      icon: ShoppingCart,
      revenue: commissionStats?.orders?.totalRevenue || 0,
      commission: commissionStats?.orders?.commissionEarned || 0,
      count: commissionStats?.orders?.totalOrders || 0,
      description: "Commission from product orders",
    },
    {
      category: "Workshop Bookings",
      rate: "18%",
      color: "bg-purple-500",
      icon: Calendar,
      revenue: commissionStats?.workshops?.totalRevenue || 0,
      commission: commissionStats?.workshops?.commissionEarned || 0,
      count: commissionStats?.workshops?.totalBookings || 0,
      description: "Commission from workshop bookings",
    },
  ];

  const totalCommission = commissionStats?.total?.commission || 0;
  const totalRevenue = commissionStats?.total?.revenue || 0;
  const averageCommissionRate = totalRevenue > 0 ? (totalCommission / totalRevenue) * 100 : 0;

  const monthlyTrends = [
    { month: "Oct 2024", revenue: 45000, commission: 5400 },
    { month: "Nov 2024", revenue: 52000, commission: 6240 },
    { month: "Dec 2024", revenue: 61000, commission: 7320 },
    { month: "Jan 2025", revenue: 58000, commission: 6960 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Commission Tracking</h1>
            <p className="text-gray-600">Monitor revenue and commission earnings across all platform activities</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" size="sm" data-testid="button-filter-commissions">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button className="bg-whatsapp hover:bg-whatsapp-dark" size="sm" data-testid="button-export-report">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-whatsapp" />
              <Badge className="bg-green-100 text-green-800">+18%</Badge>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1" data-testid="total-commission">
              ₹{Math.round(totalCommission).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Commission</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-orange-warm" />
              <Badge className="bg-blue-100 text-blue-800">+15%</Badge>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1" data-testid="total-revenue">
              ₹{Math.round(totalRevenue).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Platform Revenue</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-golden" />
              <Badge className="bg-purple-100 text-purple-800">+12%</Badge>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1" data-testid="average-commission-rate">
              {averageCommissionRate.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">Avg Commission Rate</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-8 h-8 text-purple-500" />
              <Badge className="bg-orange-100 text-orange-800">This Month</Badge>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1" data-testid="monthly-commission">
              ₹{Math.round(monthlyTrends[monthlyTrends.length - 1]?.commission || 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Monthly Commission</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="breakdown" className="space-y-6">
        <TabsList>
          <TabsTrigger value="breakdown" data-testid="tab-breakdown">Commission Breakdown</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Monthly Trends</TabsTrigger>
          <TabsTrigger value="payouts" data-testid="tab-payouts">Payout Management</TabsTrigger>
        </TabsList>

        <TabsContent value="breakdown">
          {/* Commission Breakdown */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {commissionBreakdown.map((item) => (
              <Card key={item.category} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 ${item.color} rounded-lg flex items-center justify-center`}>
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant="outline" className="font-semibold">
                      {item.rate}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{item.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">{item.description}</p>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Revenue</span>
                      <span className="font-semibold">₹{Math.round(item.revenue).toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Commission Earned</span>
                      <span className="font-bold text-whatsapp">₹{Math.round(item.commission).toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Transactions</span>
                      <span className="font-semibold">{item.count}</span>
                    </div>

                    <Progress 
                      value={item.revenue > 0 ? (item.commission / item.revenue) * 100 : 0} 
                      className="h-2"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Detailed Breakdown Table */}
          <Card>
            <CardHeader>
              <CardTitle>Commission Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Category</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Rate</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Volume</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Revenue</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Commission</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commissionBreakdown.map((item, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 ${item.color} rounded-lg flex items-center justify-center`}>
                              <item.icon className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-medium">{item.category}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{item.rate}</Badge>
                        </td>
                        <td className="py-3 px-4">{item.count}</td>
                        <td className="py-3 px-4">₹{Math.round(item.revenue).toLocaleString()}</td>
                        <td className="py-3 px-4 font-semibold text-whatsapp">₹{Math.round(item.commission).toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends">
          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Revenue & Commission Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {monthlyTrends.map((trend, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-900">{trend.month}</h4>
                      <Badge variant="secondary">
                        {index > 0 ? (
                          trend.commission > monthlyTrends[index - 1].commission ? "↗" : "↘"
                        ) : ""}
                        {index > 0 ? 
                          `${(((trend.commission - monthlyTrends[index - 1].commission) / monthlyTrends[index - 1].commission) * 100).toFixed(1)}%`
                          : "Baseline"
                        }
                      </Badge>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Total Revenue</div>
                        <div className="text-xl font-bold text-gray-900">₹{trend.revenue.toLocaleString()}</div>
                        <Progress value={75} className="h-2 mt-2" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Commission Earned</div>
                        <div className="text-xl font-bold text-whatsapp">₹{trend.commission.toLocaleString()}</div>
                        <Progress value={(trend.commission / trend.revenue) * 100} className="h-2 mt-2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payouts">
          {/* Payout Management */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Pending Payouts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { instructor: "Chef Rakesh Kumar", amount: 8500, type: "Course Commission", dueDate: "Jan 15, 2025" },
                    { instructor: "Baker Sarah", amount: 3200, type: "Workshop Commission", dueDate: "Jan 15, 2025" },
                    { instructor: "Meera's Kitchen", amount: 1800, type: "Order Commission", dueDate: "Jan 10, 2025" },
                  ].map((payout, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{payout.instructor}</h4>
                        <Badge variant="outline">{payout.type}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-lg font-bold text-whatsapp">₹{payout.amount.toLocaleString()}</div>
                          <div className="text-sm text-gray-500">Due: {payout.dueDate}</div>
                        </div>
                        <Button size="sm" className="bg-whatsapp hover:bg-whatsapp-dark" data-testid={`process-payout-${index}`}>
                          Process Payout
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payout History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { instructor: "Chef Marie Dubois", amount: 12500, type: "Course Commission", paidDate: "Dec 15, 2024", status: "Completed" },
                    { instructor: "Traditional Sweets Co.", amount: 5600, type: "Order Commission", paidDate: "Dec 10, 2024", status: "Completed" },
                    { instructor: "Baking Academy", amount: 8900, type: "Workshop Commission", paidDate: "Dec 5, 2024", status: "Completed" },
                  ].map((payout, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{payout.instructor}</h4>
                        <Badge className="bg-green-100 text-green-800">{payout.status}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-lg font-semibold text-gray-900">₹{payout.amount.toLocaleString()}</div>
                          <div className="text-sm text-gray-500">Paid: {payout.paidDate}</div>
                        </div>
                        <Badge variant="outline">{payout.type}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
