import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, MessageCircle, Calendar, Users, Star, Reply, Plus } from "lucide-react";

export default function Community() {
  const { data: forumPosts } = useQuery({
    queryKey: ["/api/forum/posts"],
  });

  const { data: challenges } = useQuery({
    queryKey: ["/api/challenges"],
  });

  // Mock data for success stories and active challenges
  const successStories = [
    {
      id: 1,
      user: { name: "Priya Sharma", avatar: "", location: "Mumbai" },
      story: "Started with zero experience, now earning ₹50k/month from my home bakery!",
    },
    {
      id: 2,
      user: { name: "Anjali Patel", avatar: "", location: "Ahmedabad" },
      story: "TBJ helped me launch my wedding cake business. 200+ orders this year!",
    },
  ];

  const activeChallenge = {
    title: "#30DaysOfBaking",
    description: "Bake something new every day this month",
    participants: 2450,
    daysLeft: 15,
  };

  const upcomingEvents = [
    {
      title: "Virtual Cake Decorating Workshop",
      date: "Dec 15, 2024",
      time: "2:00 PM IST",
      organizer: "Chef Meera",
    },
    {
      title: "Bread Making Masterclass",
      date: "Dec 20, 2024",
      time: "10:00 AM IST",
      organizer: "Baker's Guild",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Baking Community</h1>
        <p className="text-gray-600">Connect with fellow bakers, share experiences, and grow together</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Success Stories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-golden" />
                <span>Success Stories</span>
              </div>
              <Button 
                size="sm" 
                variant="outline"
                data-testid="button-share-story"
                onClick={() => window.open('https://wa.me/919876543210?text=Hi%20TBJ!%20I%20want%20to%20share%20my%20baking%20success%20story%20with%20the%20community.%20Here%27s%20my%20story:%20', '_blank')}
              >
                <Plus className="w-4 h-4 mr-1" />
                Share
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {successStories.map((story) => (
              <div key={story.id} className="border-l-4 border-whatsapp pl-4">
                <p className="text-gray-600 text-sm mb-2">"{story.story}"</p>
                <div className="flex items-center space-x-2">
                  <Avatar className="w-6 h-6">
                    <AvatarImage src={story.user.avatar} />
                    <AvatarFallback>{story.user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium text-gray-900">{story.user.name}</span>
                  <span className="text-xs text-gray-500">{story.user.location}</span>
                </div>
              </div>
            ))}
            <Button className="w-full bg-golden text-white hover:bg-yellow-600" data-testid="button-share-story">
              <Plus className="w-4 h-4 mr-2" />
              Share Your Story
            </Button>
          </CardContent>
        </Card>

        {/* Q&A Forum */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5 text-purple-500" />
              <span>Q&A Forum</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(forumPosts && Array.isArray(forumPosts) ? forumPosts : []).slice(0, 3).map((post: any) => (
              <div key={post.id} className="border border-gray-200 rounded-lg p-3">
                <h4 className="font-medium text-gray-900 text-sm mb-1">{post.title}</h4>
                <p className="text-gray-600 text-xs mb-2">{post.content.slice(0, 80)}...</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>by {post.author?.fullName || 'Anonymous'}</span>
                  <span className="flex items-center">
                    <Reply className="w-3 h-3 mr-1" />
                    {post.replyCount} replies
                  </span>
                </div>
              </div>
            )) || (
              <div className="text-center py-4">
                <p className="text-gray-500 text-sm">No forum posts yet</p>
              </div>
            )}
            
            <Button 
              className="w-full bg-purple-500 text-white hover:bg-purple-600" 
              data-testid="button-ask-question"
              onClick={() => window.open('https://wa.me/919876543210?text=Hi%20TBJ!%20I%20have%20a%20baking%20question%20I%27d%20like%20to%20ask%20the%20community:%20', '_blank')}
            >
              <Plus className="w-4 h-4 mr-2" />
              Ask a Question
            </Button>
          </CardContent>
        </Card>

        {/* Challenges & Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-orange-warm" />
              <span>Challenges & Events</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Current Challenge */}
            <div className="bg-gradient-to-r from-orange-warm/10 to-golden/10 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Trophy className="w-4 h-4 text-orange-warm" />
                <Badge variant="secondary" className="bg-orange-warm text-white">ACTIVE CHALLENGE</Badge>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{activeChallenge.title}</h4>
              <p className="text-gray-600 text-sm mb-3">{activeChallenge.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{activeChallenge.participants} participants</span>
                <Button size="sm" className="bg-orange-warm text-white hover:bg-orange-600" data-testid="button-join-challenge">
                  Join Challenge
                </Button>
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="space-y-3">
              <h5 className="font-medium text-gray-900">Upcoming Events</h5>
              {upcomingEvents.map((event, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <h4 className="font-medium text-gray-900 text-sm mb-1">{event.title}</h4>
                  <p className="text-gray-600 text-xs mb-2">by {event.organizer}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{event.date}</span>
                    <Button size="sm" variant="outline" data-testid={`button-register-event-${index}`}>
                      Register
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Button className="w-full bg-orange-warm text-white hover:bg-orange-600" data-testid="button-view-all-events">
              View All Events
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Community Stats */}
      <div className="mt-12 bg-gray-50 rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Community Impact</h2>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-whatsapp mb-2">2,500+</div>
            <div className="text-gray-600">Active Members</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-warm mb-2">1,200+</div>
            <div className="text-gray-600">Success Stories</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-golden mb-2">850+</div>
            <div className="text-gray-600">Q&A Resolved</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-500 mb-2">45+</div>
            <div className="text-gray-600">Events Hosted</div>
          </div>
        </div>
      </div>

      {/* Community Guidelines */}
      <div className="mt-12 bg-white border border-gray-200 rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Community Guidelines</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="bg-whatsapp rounded-full p-1 mt-1">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Be Respectful</h4>
                <p className="text-gray-600 text-sm">Treat all community members with kindness and respect</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-whatsapp rounded-full p-1 mt-1">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Share Knowledge</h4>
                <p className="text-gray-600 text-sm">Help others by sharing your baking tips and experiences</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="bg-whatsapp rounded-full p-1 mt-1">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Stay On Topic</h4>
                <p className="text-gray-600 text-sm">Keep discussions related to baking and the community</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-whatsapp rounded-full p-1 mt-1">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">No Spam</h4>
                <p className="text-gray-600 text-sm">Avoid repetitive posts and excessive self-promotion</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
