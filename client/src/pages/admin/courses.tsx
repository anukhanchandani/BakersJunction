import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Check, X, Clock, Users, Star, BookOpen } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AdminCourses() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingCourses, isLoading: pendingLoading } = useQuery({
    queryKey: ["/api/admin/courses/pending"],
  });

  const { data: allCourses, isLoading: allLoading } = useQuery({
    queryKey: ["/api/courses"],
    queryFn: () => fetch("/api/courses").then(res => res.json()),
  });

  const approveMutation = useMutation({
    mutationFn: (courseId: string) => apiRequest("PATCH", `/api/courses/${courseId}/approve`),
    onSuccess: () => {
      toast({
        title: "Course Approved",
        description: "The course has been approved and published.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/courses/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to approve course. Please try again.",
        variant: "destructive",
      });
    },
  });

  const approvedCourses = allCourses?.filter((course: any) => course.isApproved) || [];
  const rejectedCourses = allCourses?.filter((course: any) => !course.isApproved && !pendingCourses?.some((p: any) => p.id === course.id)) || [];

  const filterCourses = (courses: any[]) => {
    return courses.filter((course: any) =>
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor?.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const CourseCard = ({ course, showActions = false }: { course: any; showActions?: boolean }) => (
    <Card key={course.id} className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2">{course.title}</CardTitle>
            <p className="text-gray-600 text-sm mb-3">{course.description}</p>
            
            <div className="flex items-center space-x-4 mb-3">
              <Badge variant={course.level === 'beginner' ? 'secondary' : course.level === 'intermediate' ? 'default' : 'destructive'}>
                {course.level}
              </Badge>
              <Badge variant="outline">{course.category}</Badge>
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="w-4 h-4 mr-1" />
                {course.duration}
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <Users className="w-4 h-4 mr-1" />
                {course.enrollmentCount || 0}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={course.instructor?.avatar} />
                  <AvatarFallback>{course.instructor?.fullName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-medium">{course.instructor?.fullName}</div>
                  <div className="text-xs text-gray-500">{course.instructor?.role}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">₹{course.price}</div>
                {course.originalPrice && (
                  <div className="text-sm text-gray-500 line-through">₹{course.originalPrice}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      {showActions && (
        <CardContent className="pt-0">
          <div className="flex justify-end space-x-2">
            <Button
              size="sm"
              className="bg-green-600 text-white hover:bg-green-700"
              onClick={() => approveMutation.mutate(course.id)}
              disabled={approveMutation.isPending}
              data-testid={`approve-course-${course.id}`}
            >
              <Check className="w-4 h-4 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              data-testid={`reject-course-${course.id}`}
            >
              <X className="w-4 h-4 mr-1" />
              Reject
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Course Management</h1>
        <p className="text-gray-600">Review, approve, and manage all platform courses</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search courses or instructors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="search-courses"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-yellow-600 mb-2">
              {pendingCourses?.length || 0}
            </div>
            <div className="text-sm text-gray-600">Pending Approval</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">
              {approvedCourses.length}
            </div>
            <div className="text-sm text-gray-600">Approved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-600 mb-2">
              {allCourses?.reduce((sum: number, course: any) => sum + (course.enrollmentCount || 0), 0) || 0}
            </div>
            <div className="text-sm text-gray-600">Total Enrollments</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-purple-600 mb-2">
              ₹{Math.round(allCourses?.reduce((sum: number, course: any) => sum + (parseFloat(course.price) * (course.enrollmentCount || 0)), 0) || 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Revenue</div>
          </CardContent>
        </Card>
      </div>

      {/* Course Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending ({pendingCourses?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="approved" data-testid="tab-approved">
            Approved ({approvedCourses.length})
          </TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">
            All Courses ({allCourses?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <div className="space-y-4">
            {pendingLoading ? (
              <div className="grid gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-48"></div>
                ))}
              </div>
            ) : filterCourses(pendingCourses || []).length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No pending courses</h3>
                <p className="text-gray-600">All courses have been reviewed</p>
              </div>
            ) : (
              filterCourses(pendingCourses || []).map((course: any) => (
                <CourseCard key={course.id} course={course} showActions={true} />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="approved">
          <div className="grid md:grid-cols-2 gap-6">
            {allLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-64"></div>
              ))
            ) : filterCourses(approvedCourses).length === 0 ? (
              <div className="col-span-full text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No approved courses found</h3>
                <p className="text-gray-600">Try adjusting your search terms</p>
              </div>
            ) : (
              filterCourses(approvedCourses).map((course: any) => (
                <CourseCard key={course.id} course={course} />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="all">
          <div className="grid md:grid-cols-2 gap-6">
            {allLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-64"></div>
              ))
            ) : filterCourses(allCourses || []).length === 0 ? (
              <div className="col-span-full text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
                <p className="text-gray-600">Try adjusting your search terms</p>
              </div>
            ) : (
              filterCourses(allCourses || []).map((course: any) => (
                <CourseCard key={course.id} course={course} showActions={!course.isApproved} />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
