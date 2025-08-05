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
