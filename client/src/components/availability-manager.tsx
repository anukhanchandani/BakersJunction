import { useState } from "react";
import { Clock, Calendar, CalendarDays, Calendar1, CalendarX2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { type AvailabilityType, type Weekday, availabilityTypes, weekdays } from "@shared/schema";

interface AvailabilityManagerProps {
  availabilityType?: AvailabilityType;
  availableFromDate?: string | null;
  availableToDate?: string | null;
  availableWeekdays?: Weekday[] | null;
  availabilityNotes?: string | null;
  onAvailabilityChange: (availability: {
    availabilityType: AvailabilityType;
    availableFromDate?: string | null;
    availableToDate?: string | null;
    availableWeekdays?: Weekday[] | null;
    availabilityNotes?: string | null;
  }) => void;
  className?: string;
}

export default function AvailabilityManager({
  availabilityType = "always",
  availableFromDate,
  availableToDate,
  availableWeekdays,
  availabilityNotes,
  onAvailabilityChange,
  className
}: AvailabilityManagerProps) {
  const [type, setType] = useState<AvailabilityType>(availabilityType);
  const [fromDate, setFromDate] = useState<Date | undefined>(
    availableFromDate ? new Date(availableFromDate) : undefined
  );
  const [toDate, setToDate] = useState<Date | undefined>(
    availableToDate ? new Date(availableToDate) : undefined
  );
  const [selectedWeekdays, setSelectedWeekdays] = useState<Weekday[]>(
    availableWeekdays || []
  );
  const [notes, setNotes] = useState(availabilityNotes || "");

  const updateAvailability = (updates: Partial<{
    type: AvailabilityType;
    fromDate: Date | undefined;
    toDate: Date | undefined;
    weekdays: Weekday[];
    notes: string;
  }>) => {
    const newType = updates.type || type;
    const newFromDate = updates.fromDate !== undefined ? updates.fromDate : fromDate;
    const newToDate = updates.toDate !== undefined ? updates.toDate : toDate;
    const newWeekdays = updates.weekdays || selectedWeekdays;
    const newNotes = updates.notes !== undefined ? updates.notes : notes;

    // Update local state
    if (updates.type) setType(newType);
    if (updates.fromDate !== undefined) setFromDate(newFromDate);
    if (updates.toDate !== undefined) setToDate(newToDate);
    if (updates.weekdays) setSelectedWeekdays(newWeekdays);
    if (updates.notes !== undefined) setNotes(newNotes);

    // Prepare data for callback
    let callbackData: any = {
      availabilityType: newType,
      availabilityNotes: newNotes || null
    };

    switch (newType) {
      case "always":
        callbackData = {
          ...callbackData,
          availableFromDate: null,
          availableToDate: null,
          availableWeekdays: null
        };
        break;
      case "specific_date":
        callbackData = {
          ...callbackData,
          availableFromDate: newFromDate ? format(newFromDate, 'yyyy-MM-dd') : null,
          availableToDate: null,
          availableWeekdays: null
        };
        break;
      case "date_range":
        callbackData = {
          ...callbackData,
          availableFromDate: newFromDate ? format(newFromDate, 'yyyy-MM-dd') : null,
          availableToDate: newToDate ? format(newToDate, 'yyyy-MM-dd') : null,
          availableWeekdays: null
        };
        break;
      case "weekdays":
        callbackData = {
          ...callbackData,
          availableFromDate: null,
          availableToDate: null,
          availableWeekdays: newWeekdays
        };
        break;
      case "weekends":
        callbackData = {
          ...callbackData,
          availableFromDate: null,
          availableToDate: null,
          availableWeekdays: null
        };
        break;
    }

    onAvailabilityChange(callbackData);
  };

  const handleWeekdayToggle = (weekday: Weekday, checked: boolean) => {
    const newWeekdays = checked
      ? [...selectedWeekdays, weekday]
      : selectedWeekdays.filter(d => d !== weekday);
    updateAvailability({ weekdays: newWeekdays });
  };

  const getTypeIcon = (type: AvailabilityType) => {
    switch (type) {
      case "always": return <Calendar className="h-4 w-4" />;
      case "specific_date": return <Calendar1 className="h-4 w-4" />;
      case "date_range": return <CalendarDays className="h-4 w-4" />;
      case "weekdays": return <CalendarX2 className="h-4 w-4" />;
      case "weekends": return <CalendarX2 className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Product Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Availability Type Selection */}
        <div className="space-y-2">
          <Label>Availability Type</Label>
          <Select value={type} onValueChange={(value: AvailabilityType) => updateAvailability({ type: value })}>
            <SelectTrigger data-testid="availability-type-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="always">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Always Available
                </div>
              </SelectItem>
              <SelectItem value="specific_date">
                <div className="flex items-center gap-2">
                  <Calendar1 className="h-4 w-4" />
                  Specific Date
                </div>
              </SelectItem>
              <SelectItem value="date_range">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Date Range
                </div>
              </SelectItem>
              <SelectItem value="weekdays">
                <div className="flex items-center gap-2">
                  <CalendarX2 className="h-4 w-4" />
                  Specific Weekdays
                </div>
              </SelectItem>
              <SelectItem value="weekends">
                <div className="flex items-center gap-2">
                  <CalendarX2 className="h-4 w-4" />
                  Weekends Only
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Date Inputs for specific_date and date_range */}
        {(type === "specific_date" || type === "date_range") && (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{type === "specific_date" ? "Available Date" : "From Date"}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !fromDate && "text-muted-foreground"
                    )}
                    data-testid="from-date-picker"
                  >
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {fromDate ? format(fromDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={fromDate}
                    onSelect={(date) => updateAvailability({ fromDate: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {type === "date_range" && (
              <div className="space-y-2">
                <Label>To Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !toDate && "text-muted-foreground"
                      )}
                      data-testid="to-date-picker"
                    >
                      <CalendarDays className="mr-2 h-4 w-4" />
                      {toDate ? format(toDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={toDate}
                      onSelect={(date) => updateAvailability({ toDate: date })}
                      initialFocus
                      disabled={(date) => fromDate ? date < fromDate : false}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
        )}

        {/* Weekday Selection */}
        {type === "weekdays" && (
          <div className="space-y-2">
            <Label>Select Available Days</Label>
            <div className="grid grid-cols-2 gap-2">
              {weekdays.map((weekday) => (
                <div key={weekday} className="flex items-center space-x-2">
                  <Checkbox
                    id={weekday}
                    checked={selectedWeekdays.includes(weekday)}
                    onCheckedChange={(checked) => handleWeekdayToggle(weekday, checked as boolean)}
                    data-testid={`weekday-${weekday}`}
                  />
                  <Label htmlFor={weekday} className="capitalize">
                    {weekday}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Availability Notes */}
        <div className="space-y-2">
          <Label>Additional Notes (Optional)</Label>
          <Textarea
            placeholder="e.g., 'Available for pickup after 6 PM' or 'Advance orders preferred'"
            value={notes}
            onChange={(e) => updateAvailability({ notes: e.target.value })}
            className="min-h-[80px]"
            data-testid="availability-notes"
          />
        </div>

        {/* Current Settings Summary */}
        <div className="pt-3 border-t">
          <div className="flex items-center gap-2 mb-2">
            {getTypeIcon(type)}
            <span className="font-medium text-sm">Current Availability:</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {type === "always" && "This product is always available"}
            {type === "specific_date" && fromDate && `Available on ${format(fromDate, "PPP")}`}
            {type === "date_range" && fromDate && toDate && `Available from ${format(fromDate, "MMM d")} to ${format(toDate, "MMM d, yyyy")}`}
            {type === "weekdays" && selectedWeekdays.length > 0 && `Available on: ${selectedWeekdays.map(d => d.charAt(0).toUpperCase() + d.slice(1)).join(", ")}`}
            {type === "weekends" && "Available on weekends only"}
            {notes && (
              <div className="mt-1 italic">Note: {notes}</div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}