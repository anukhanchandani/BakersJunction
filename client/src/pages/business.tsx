import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calculator, FileText, Palette, TrendingUp, Users, MessageCircle, CheckCircle, ArrowRight } from "lucide-react";

export default function Business() {
  const businessSteps = [
    {
      id: 1,
      title: "Business Planning",
      description: "Define your niche, target market, and business goals",
      status: "completed",
      tools: ["Market Research Guide", "Business Plan Template"],
    },
    {
      id: 2,
      title: "Legal & Registration",
      description: "Register your business and understand food safety regulations",
      status: "current",
      tools: ["Registration Checklist", "FSSAI Guidelines"],
    },
    {
      id: 3,
      title: "Kitchen Setup",
      description: "Set up your home kitchen for commercial baking",
      status: "pending",
      tools: ["Equipment Checklist", "Safety Guidelines"],
    },
    {
      id: 4,
      title: "Product Development",
      description: "Develop your signature recipes and product line",
      status: "pending",
      tools: ["Recipe Costing Tool", "Product Portfolio Template"],
    },
    {
      id: 5,
      title: "Pricing Strategy",
      description: "Calculate costs and set profitable pricing",
      status: "pending",
      tools: ["Pricing Calculator", "Profit Margin Analyzer"],
    },
    {
      id: 6,
      title: "Marketing & Branding",
      description: "Create your brand identity and marketing materials",
      status: "pending",
      tools: ["Logo Maker", "Social Media Templates"],
    },
  ];

  const businessTools = [
    {
      title: "Pricing Calculator",
      description: "Calculate ingredient costs, labor, and set profitable prices",
      icon: Calculator,
      color: "bg-whatsapp",
      features: ["Ingredient cost tracking", "Labor cost calculation", "Profit margin optimization"],
    },
    {
      title: "Business Templates",
      description: "Ready-to-use templates for your baking business",
      icon: FileText,
      color: "bg-orange-warm",
      features: ["Product catalogs", "Price lists", "Invoice templates"],
    },
    {
      title: "Marketing Materials",
      description: "Professional designs for your brand promotion",
      icon: Palette,
      color: "bg-golden",
      features: ["Social media posts", "Flyers and banners", "Menu designs"],
    },
    {
      title: "Analytics Dashboard",
      description: "Track your business performance and growth",
      icon: TrendingUp,
      color: "bg-purple-500",
      features: ["Sales tracking", "Customer insights", "Profit analysis"],
    },
  ];

  const successMetrics = [
    { label: "Home Bakers Started", value: "500+", change: "+15%" },
    { label: "Average Monthly Revenue", value: "₹35,000", change: "+22%" },
    { label: "Success Rate", value: "87%", change: "+5%" },
    { label: "Business Mentors", value: "50+", change: "New" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Builder</h1>
        <p className="text-gray-600">Transform your passion into profit with our comprehensive business building tools</p>
      </div>

      {/* AI Assistant CTA */}
      <div className="bg-gradient-to-r from-whatsapp to-whatsapp-dark rounded-2xl p-8 text-white mb-12">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Start Your Baking Business Journey</h2>
            <p className="text-lg mb-6 opacity-90">Get personalized guidance from our AI-powered WhatsApp assistant. Available 24/7 to help you at every step.</p>
            <Button className="bg-white text-whatsapp px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100" data-testid="button-start-ai-guidance">
              <MessageCircle className="w-5 h-5 mr-2" />
              Start AI Guidance
            </Button>
          </div>
          <div className="relative">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-whatsapp" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold">TBJ Business Assistant</div>
                  <div className="text-xs opacity-75">● Always Available</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-sm">Let's create your business roadmap! What's your baking experience?</p>
                </div>
                <div className="text-right">
                  <div className="bg-white text-whatsapp rounded-lg p-2 inline-block">
                    <p className="text-sm">I'm a complete beginner</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Business Journey Steps */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Business Journey</h2>
        <div className="space-y-4">
          {businessSteps.map((step, index) => (
            <Card key={step.id} className={`${step.status === 'current' ? 'border-whatsapp bg-green-50' : ''}`}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step.status === 'completed' ? 'bg-whatsapp text-white' :
                    step.status === 'current' ? 'bg-orange-warm text-white' :
                    'bg-gray-200 text-gray-500'
                  }`}>
                    {step.status === 'completed' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <span className="text-sm font-semibold">{step.id}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                      <Badge variant={
                        step.status === 'completed' ? 'default' :
                        step.status === 'current' ? 'secondary' :
                        'outline'
                      } className={
                        step.status === 'completed' ? 'bg-whatsapp' :
                        step.status === 'current' ? 'bg-orange-warm text-white' :
                        ''
                      }>
                        {step.status === 'completed' ? 'Completed' :
                         step.status === 'current' ? 'In Progress' :
                         'Coming Up'}
                      </Badge>
                    </div>
                    <p className="text-gray-600 mb-3">{step.description}</p>
                    <div className="flex items-center space-x-4">
                      <div className="flex flex-wrap gap-2">
                        {step.tools.map((tool) => (
                          <Badge key={tool} variant="outline" className="text-xs">
                            {tool}
                          </Badge>
                        ))}
                      </div>
                      {step.status === 'current' && (
                        <Button size="sm" className="bg-orange-warm hover:bg-orange-600" data-testid={`button-continue-step-${step.id}`}>
                          Continue <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Business Tools */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Business Tools</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {businessTools.map((tool) => (
            <Card key={tool.title} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className={`w-12 h-12 ${tool.color} rounded-lg flex items-center justify-center mb-4`}>
                  <tool.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg">{tool.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{tool.description}</p>
                <ul className="space-y-1 mb-4">
                  {tool.features.map((feature) => (
                    <li key={feature} className="text-sm text-gray-500 flex items-center">
                      <CheckCircle className="w-3 h-3 text-whatsapp mr-2 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button className="w-full" variant="outline" data-testid={`button-tool-${tool.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  Access Tool
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Success Metrics */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Success Stories</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {successMetrics.map((metric) => (
            <Card key={metric.label}>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-whatsapp mb-2">{metric.value}</div>
                <div className="text-sm text-gray-600 mb-2">{metric.label}</div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {metric.change}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-gray-50 rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What Our Bakers Say</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              name: "Priya Sharma",
              location: "Mumbai",
              business: "Sweet Dreams Bakery",
              testimonial: "TBJ's business tools helped me price my products correctly and grow from ₹5k to ₹45k monthly revenue in just 6 months!",
              rating: 5,
            },
            {
              name: "Anjali Patel",
              location: "Pune",
              business: "Anjali's Cakes",
              testimonial: "The AI assistant guided me through every step. From registration to my first 100 orders, TBJ was there for support.",
              rating: 5,
            },
            {
              name: "Meera Singh",
              location: "Delhi",
              business: "Traditional Treats",
              testimonial: "The marketing templates saved me thousands on design costs. My social media engagement increased by 300%!",
              rating: 5,
            },
          ].map((testimonial, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-600 mb-4">"{testimonial.testimonial}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">{testimonial.business} • {testimonial.location}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
