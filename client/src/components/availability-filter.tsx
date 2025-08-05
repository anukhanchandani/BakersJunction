import { Calendar, Clock, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useState } from "react";

interface AvailabilityFilterProps {
  onFilterChange: (filters: { availableDate?: string; availabilityType?: string; location?: string }) => void;
  className?: string;
}

export default function AvailabilityFilter({ onFilterChange, className }: AvailabilityFilterProps) {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [availabilityType, setAvailabilityType] = useState<string>("");
  const [location, setLocation] = useState<string>("");

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    const dateString = date ? format(date, 'yyyy-MM-dd') : undefined;
    onFilterChange({
      availableDate: dateString,
      availabilityType: availabilityType || undefined,
      location: location || undefined
    });
  };

  const handleTypeChange = (type: string) => {
    const newType = type === "all" ? "" : type;
    setAvailabilityType(newType);
    onFilterChange({
      availableDate: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined,
      availabilityType: newType || undefined,
      location: location || undefined
    });
  };

  const handleLocationChange = (loc: string) => {
    const newLocation = loc === "all" ? "" : loc;
    setLocation(newLocation);
    onFilterChange({
      availableDate: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined,
      availabilityType: availabilityType || undefined,
      location: newLocation || undefined
    });
  };

  const clearFilters = () => {
    setSelectedDate(undefined);
    setAvailabilityType("");
    setLocation("");
    onFilterChange({});
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Availability Type */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Availability type</label>
          <Select value={availabilityType} onValueChange={handleTypeChange}>
            <SelectTrigger data-testid="availability-type-select">
              <SelectValue placeholder="All products" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All products</SelectItem>
              <SelectItem value="always">Always available</SelectItem>
              <SelectItem value="specific_date">Specific dates</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Date Selection - only show when specific_date is selected */}
        {availabilityType === "specific_date" && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Available on date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                  data-testid="date-picker-trigger"
                >
                  <CalendarDays className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  initialFocus
                  data-testid="date-picker-calendar"
                />
              </PopoverContent>
            </Popover>
          </div>
        )}

        {/* Location Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Location</label>
          <Select value={location} onValueChange={handleLocationChange}>
            <SelectTrigger data-testid="location-select">
              <SelectValue placeholder="All locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              <SelectItem value="Mumbai">Mumbai</SelectItem>
              <SelectItem value="Delhi">Delhi</SelectItem>
              <SelectItem value="Bangalore">Bangalore</SelectItem>
              <SelectItem value="Chennai">Chennai</SelectItem>
              <SelectItem value="Pune">Pune</SelectItem>
              <SelectItem value="Hyderabad">Hyderabad</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Active Filters Display */}
        {(selectedDate || availabilityType || location) && (
          <div className="pt-2 border-t">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters}
                data-testid="clear-filters-button"
              >
                Clear all
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {availabilityType && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {availabilityType === "always" ? "Always available" : "Specific dates"}
                </span>
              )}
              {selectedDate && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Date: {format(selectedDate, "MMM d, yyyy")}
                </span>
              )}
              {location && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Location: {location}
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}