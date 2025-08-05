import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, Users, Star, BookOpen } from "lucide-react";

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    description: string;
    price: string;
    originalPrice?: string;
    duration: string;
    level: string;
    category: string;
    thumbnail?: string;
    enrollmentCount: number;
    rating: string;
    reviewCount: number;
    instructor: {
      id: string;
      fullName: string;
      avatar?: string;
      role?: string;
    };
    isApproved: boolean;
  };
}

export default function CourseCard({ course }: CourseCardProps) {
  const handleEnroll = () => {
    // In a real implementation, this would open enrollment flow
    alert(`Enrolling in course: ${course.title}`);
  };

  const getLevelColor = (level: string) => {
    const colors: { [key: string]: string } = {
      'beginner': 'bg-green-100 text-green-800',
      'intermediate': 'bg-yellow-100 text-yellow-800',
      'advanced': 'bg-red-100 text-red-800',
    };
    return colors[level.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'baking-basics': 'bg-blue-100 text-blue-800',
      'cake-decorating': 'bg-purple-100 text-purple-800',
      'pastry': 'bg-orange-100 text-orange-800',
      'bread': 'bg-golden/20 text-golden',
      'traditional': 'bg-pink-100 text-pink-800',
    };
    return colors[category.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-shadow">
      <div className="relative">
        <img 
          src={course.thumbnail || "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=240"} 
          alt={course.title}
          className="w-full h-48 object-cover"
        />
        {course.originalPrice && (
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-2">
            <div className="text-orange-warm font-bold text-sm">₹{course.price}</div>
            <div className="text-gray-600 text-xs line-through">₹{course.originalPrice}</div>
          </div>
        )}
      </div>
      
      <CardHeader>
        <div className="flex items-center justify-between mb-3">
          <Badge className={getLevelColor(course.level)}>
            {course.level}
          </Badge>
          <div className="flex items-center text-yellow-400">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-gray-700 ml-1" data-testid={`course-rating-${course.id}`}>
              {course.rating}
            </span>
          </div>
        </div>
        <CardTitle className="text-xl mb-2" data-testid={`course-title-${course.id}`}>
          {course.title}
        </CardTitle>
        <p className="text-gray-600 mb-4">{course.description}</p>
        
        <div className="flex items-center space-x-4 mb-4 text-sm text-gray-500">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            <span data-testid={`course-duration-${course.id}`}>{course.duration}</span>
          </div>
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1" />
            <span data-testid={`course-enrolled-${course.id}`}>{course.enrollmentCount}</span>
          </div>
          <div className="flex items-center">
            <BookOpen className="w-4 h-4 mr-1" />
            <Badge className={getCategoryColor(course.category)} variant="outline">
              {course.category.replace('-', ' ')}
            </Badge>
          </div>
        </div>

        <div className="flex items-center space-x-3 mb-4">
          <Avatar className="w-8 h-8">
            <AvatarImage src={course.instructor.avatar} />
            <AvatarFallback>{course.instructor.fullName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-medium" data-testid={`instructor-name-${course.id}`}>
              {course.instructor.fullName}
            </div>
            <div className="text-xs text-gray-500">{course.instructor.role || 'Instructor'}</div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-gray-900" data-testid={`course-price-${course.id}`}>
              ₹{course.price}
            </span>
            {course.originalPrice && (
              <span className="text-gray-500 line-through ml-2">₹{course.originalPrice}</span>
            )}
          </div>
          <Button 
            className="bg-orange-warm text-white hover:bg-orange-600"
            onClick={handleEnroll}
            disabled={!course.isApproved}
            data-testid={`enroll-button-${course.id}`}
          >
            {course.isApproved ? 'Enroll Now' : 'Pending Approval'}
          </Button>
        </div>
        
        {!course.isApproved && (
          <div className="mt-2">
            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
              Awaiting Approval
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
