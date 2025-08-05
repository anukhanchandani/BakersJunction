import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen } from "lucide-react";
import CourseCard from "@/components/course-card";

export default function Courses() {
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: courses, isLoading } = useQuery({
    queryKey: ["/api/courses", selectedLevel, selectedCategory],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append("approved", "true");
      if (selectedLevel !== "all") {
        params.append("level", selectedLevel);
      }
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory);
      }
      return fetch(`/api/courses?${params}`).then(res => res.json());
    },
  });

  const levels = [
    { id: "all", label: "All Levels" },
    { id: "beginner", label: "Beginner" },
    { id: "intermediate", label: "Intermediate" },
    { id: "advanced", label: "Advanced" },
  ];

  const categories = [
    { id: "all", label: "All Categories" },
    { id: "baking-basics", label: "Baking Basics" },
    { id: "cake-decorating", label: "Cake Decorating" },
    { id: "pastry", label: "Pastry" },
    { id: "bread", label: "Bread Making" },
    { id: "traditional", label: "Traditional Sweets" },
  ];

  const filteredCourses = courses?.filter((course: any) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Baking Courses</h1>
        <p className="text-gray-600">Master the art of baking with expert-led courses</p>
      </div>

      {/* Featured Course Banner */}
      <div className="bg-gradient-to-r from-orange-warm to-golden rounded-3xl p-8 mb-12 text-white">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center bg-white/20 rounded-full px-4 py-2 text-sm font-medium mb-4">
              <BookOpen className="w-4 h-4 mr-2" />
              Featured Course
            </div>
            <h3 className="text-3xl font-bold mb-4">Complete Cake Decorating Masterclass</h3>
            <p className="text-lg mb-6 opacity-90">Learn professional cake decorating techniques from fondant work to royal icing. Perfect for aspiring cake artists.</p>
            <div className="flex items-center space-x-6 mb-6">
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>12 hours</span>
              </div>
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                </svg>
                <span>2,450 enrolled</span>
              </div>
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>4.9 (450 reviews)</span>
              </div>
            </div>
            <Button className="bg-white text-orange-warm px-8 py-3 rounded-xl font-semibold hover:bg-gray-100" data-testid="button-enroll-featured">
              Enroll Now - ₹2,999
            </Button>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400" 
              alt="Professional cake decorating workshop with colorful decorated cakes" 
              className="rounded-2xl shadow-2xl w-full h-auto" 
            />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3">
              <div className="text-orange-warm font-bold text-lg">₹2,999</div>
              <div className="text-gray-600 text-sm line-through">₹4,999</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-courses"
          />
        </div>

        {/* Level Filters */}
        <div className="flex flex-wrap gap-3">
          {levels.map((level) => (
            <Button
              key={level.id}
              variant={selectedLevel === level.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedLevel(level.id)}
              className={selectedLevel === level.id ? "bg-orange-warm hover:bg-orange-600" : ""}
              data-testid={`filter-level-${level.id}`}
            >
              {level.label}
            </Button>
          ))}
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "secondary"}
              className={`cursor-pointer ${
                selectedCategory === category.id 
                  ? "bg-orange-warm hover:bg-orange-600" 
                  : "hover:bg-gray-200"
              }`}
              onClick={() => setSelectedCategory(category.id)}
              data-testid={`filter-category-${category.id}`}
            >
              {category.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600" data-testid="text-course-count">
          {isLoading ? "Loading..." : `${filteredCourses.length} courses found`}
        </p>
      </div>

      {/* Courses Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-200 animate-pulse rounded-2xl h-96"></div>
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <BookOpen className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course: any) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      {/* Load More */}
      {filteredCourses.length > 0 && (
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" data-testid="button-load-more-courses">
            Load More Courses
          </Button>
        </div>
      )}
    </div>
  );
}
