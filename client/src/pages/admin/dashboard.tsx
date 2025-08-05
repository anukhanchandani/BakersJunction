import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, BookOpen, ShoppingCart, DollarSign, TrendingUp, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: dashboardStats, isLoading } = useQuery({
    queryKey: ["/api/admin/dashboard"],
  });

  const { data: commissionStats } = useQuery({
    queryKey: ["/api/admin/commission-stats"],
  });

  const { data: pendingCourses } = useQuery({
    queryKey: ["/api/admin/courses/pending"],
  });

  const approveMutation = useMutation({
    mutationFn: async (courseId: string) => {
      await apiRequest("POST", `/api/admin/courses/${courseId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/courses/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({
        title: "Course Approved",
        description: "The course has been approved and published successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to approve course. Please try again.",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (courseId: string) => {
      await apiRequest("POST", `/api/admin/courses/${courseId}/reject`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/courses/pending"] });
      toast({
        title: "Course Rejected",
        description: "The course has been rejected.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to reject course. Please try again.",
        variant: "destructive",
      });
    },
  });

  const statCards = [
    {
      title: "Active Users",
      value: dashboardStats?.activeUsers || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: "+12%",
    },
    {
      title: "Total Courses",
      value: dashboardStats?.totalCourses || 0,
      icon: BookOpen,
      color: "text-green-600",
      bgColor: "bg-green-50",
      change: "+8%",
    },
    {
      title: "Total Orders",
      value: dashboardStats?.totalOrders || 0,
      icon: ShoppingCart,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      change: "+15%",
    },
    {
      title: "Total Revenue",
      value: `₹${Math.round(dashboardStats?.totalRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      change: "+18%",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Monitor platform performance and manage operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className={`w-10 h-10 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {stat.change}
                </Badge>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                {isLoading ? "..." : stat.value}
              </div>
              <div className="text-sm text-gray-600">{stat.title}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Course Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Course Management</CardTitle>
              <Link href="/admin/courses">
                <Button variant="outline" size="sm" data-testid="button-view-all-courses">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingCourses?.slice(0, 3).map((course: any) => (
                <div key={course.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{course.title}</div>
                    <div className="text-xs text-gray-600">by {course.instructor?.fullName}</div>
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      className="bg-green-600 text-white hover:bg-green-700" 
                      data-testid={`button-approve-course-${course.id}`}
                      onClick={() => approveMutation.mutate(course.id)}
                      disabled={approveMutation.isPending}
                    >
                      Approve
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      data-testid={`button-reject-course-${course.id}`}
                      onClick={() => rejectMutation.mutate(course.id)}
                      disabled={rejectMutation.isPending}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4">
                  <p className="text-gray-500">No courses pending approval</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Commission Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Commission Overview</CardTitle>
              <Link href="/admin/commissions">
                <Button variant="outline" size="sm" data-testid="button-view-commissions">
                  Details
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {commissionStats ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 text-sm">Course Enrollments</div>
                    <div className="text-xs text-gray-600">12% commission rate</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">₹{Math.round(commissionStats.enrollments?.commissionEarned || 0).toLocaleString()}</div>
                    <div className="text-xs text-gray-600">{commissionStats.enrollments?.totalEnrollments} enrollments</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 text-sm">Baker Orders</div>
                    <div className="text-xs text-gray-600">8% commission rate</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">₹{Math.round(commissionStats.orders?.commissionEarned || 0).toLocaleString()}</div>
                    <div className="text-xs text-gray-600">{commissionStats.orders?.totalOrders} orders</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 text-sm">Workshop Bookings</div>
                    <div className="text-xs text-gray-600">18% commission rate</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">₹{Math.round(commissionStats.workshops?.commissionEarned || 0).toLocaleString()}</div>
                    <div className="text-xs text-gray-600">{commissionStats.workshops?.totalBookings} bookings</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900">Total Commission</span>
                    <span className="font-bold text-lg text-whatsapp">₹{Math.round(commissionStats.total?.commission || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500">Loading commission data...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Manage Courses</h3>
                <p className="text-gray-600 text-sm">Review and approve pending courses</p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Commission Reports</h3>
                <p className="text-gray-600 text-sm">Track revenue and commission earnings</p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">User Management</h3>
                <p className="text-gray-600 text-sm">Manage bakers, instructors, and users</p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
