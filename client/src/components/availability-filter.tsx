import { Calendar, Clock, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useState } from "react";

interface AvailabilityFilterProps {
  onFilterChange: (filters: { availableDate?: string; availabilityType?: string }) => void;
  className?: string;
}

export default function AvailabilityFilter({ onFilterChange, className }: AvailabilityFilterProps) {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [availabilityType, setAvailabilityType] = useState<string>("");

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    const dateString = date ? format(date, 'yyyy-MM-dd') : undefined;
    onFilterChange({
      availableDate: dateString,
      availabilityType: availabilityType || undefined
    });
  };

  const handleTypeChange = (type: string) => {
    const newType = type === "all" ? "" : type;
    setAvailabilityType(newType);
    onFilterChange({
      availableDate: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined,
      availabilityType: newType || undefined
    });
  };

  const clearFilters = () => {
    setSelectedDate(undefined);
    setAvailabilityType("");
    onFilterChange({});
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Availability Filter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Date Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Available on specific date</label>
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

        {/* Availability Type */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Availability type</label>
          <Select value={availabilityType} onValueChange={handleTypeChange}>
            <SelectTrigger data-testid="availability-type-select">
              <SelectValue placeholder="All availability types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All availability types</SelectItem>
              <SelectItem value="always">Always available</SelectItem>
              <SelectItem value="date_range">Date range</SelectItem>
              <SelectItem value="specific_date">Specific date</SelectItem>
              <SelectItem value="weekdays">Weekdays only</SelectItem>
              <SelectItem value="weekends">Weekends only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Active Filters Display */}
        {(selectedDate || availabilityType) && (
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
              {selectedDate && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Date: {format(selectedDate, "MMM d, yyyy")}
                </span>
              )}
              {availabilityType && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Type: {availabilityType.replace('_', ' ')}
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}