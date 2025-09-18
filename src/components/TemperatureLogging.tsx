import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, Thermometer, AlertTriangle, CheckCircle, RotateCcw, Bell, Calendar } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { TemperatureSlider } from "./TemperatureSlider";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin';
}

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  date: Date;
  zone: string;
  equipmentType: 'fridge' | 'freezer';
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

interface TemperatureLoggingProps {
  user: User;
  temperatureLogs: TemperatureLog[];
  onLogTemperature: (log: Omit<TemperatureLog, 'id' | 'userId' | 'userName'>) => void;
  onBack: () => void;
}

const HACCP_ZONES = [
  'Cold Storage Area',
  'Kitchen Prep Area',
  'Hot Food Display',
  'Walk-in Freezer',
  'Walk-in Refrigerator',
  'Beverage Cooler',
  'Salad Bar',
  'Dessert Cooler',
  'Meat Storage',
  'Dairy Storage',
  'Frozen Storage',
  'Receiving Area'
];

const TEMPERATURE_RANGES = {
  fridge: { min: 0, max: 5, safe: [0, 5] },
  freezer: { min: -25, max: -18, safe: [-25, -18] }
};

export function TemperatureLogging({ user, temperatureLogs, onLogTemperature, onBack }: TemperatureLoggingProps) {
  const [selectedZone, setSelectedZone] = useState<string>('');
  const [equipmentType, setEquipmentType] = useState<'fridge' | 'freezer' | ''>('');
  const [temperature, setTemperature] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [showValidation, setShowValidation] = useState<boolean>(false);
  const [currentAction, setCurrentAction] = useState<'rerecord' | 'notify_manager' | 'none'>('none');

  // Get today's logs
  const today = new Date();
  const todayLogs = temperatureLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate.toDateString() === today.toDateString();
  });

  const isCompliant = (temp: number, type: 'fridge' | 'freezer'): boolean => {
    const range = TEMPERATURE_RANGES[type];
    return temp >= range.safe[0] && temp <= range.safe[1];
  };

  const getTemperatureRange = () => {
    if (!equipmentType) return { min: -30, max: 10 };
    return TEMPERATURE_RANGES[equipmentType];
  };

  const handleTemperatureChange = (newTemp: number) => {
    setTemperature(newTemp);
    if (equipmentType) {
      setShowValidation(true);
    }
  };

  const handleSubmit = () => {
    if (!selectedZone || !equipmentType) return;

    const compliant = isCompliant(temperature, equipmentType);
    
    const log: Omit<TemperatureLog, 'id' | 'userId' | 'userName'> = {
      date: new Date(),
      zone: selectedZone,
      equipmentType,
      temperature,
      isCompliant: compliant,
      action: compliant ? 'none' : currentAction,
      notes: notes || undefined
    };

    onLogTemperature(log);
    
    // Reset form
    setSelectedZone('');
    setEquipmentType('');
    setTemperature(0);
    setNotes('');
    setShowValidation(false);
    setCurrentAction('none');
  };

  const handleNonCompliantAction = (action: 'rerecord' | 'notify_manager') => {
    setCurrentAction(action);
    if (action === 'rerecord') {
      setShowValidation(false);
      setTemperature(0);
    }
  };

  const range = getTemperatureRange();
  const isCurrentlyCompliant = equipmentType && isCompliant(temperature, equipmentType);
  const canSubmit = selectedZone && equipmentType && showValidation && (isCurrentlyCompliant || currentAction !== 'none');

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="mb-2">Temperature Logging</h1>
          <p className="text-muted-foreground">
            Record HACCP temperature checks for compliance monitoring
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Temperature Logging Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Thermometer className="w-5 h-5" />
                  <span>New Temperature Check</span>
                </CardTitle>
                <CardDescription>
                  Select the HACCP zone and equipment, then record the temperature
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Zone Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">HACCP Zone</label>
                  <Select value={selectedZone} onValueChange={setSelectedZone}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a zone to monitor" />
                    </SelectTrigger>
                    <SelectContent>
                      {HACCP_ZONES.map((zone) => (
                        <SelectItem key={zone} value={zone}>
                          {zone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Equipment Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Equipment Type</label>
                  <Select value={equipmentType} onValueChange={(value) => setEquipmentType(value as 'fridge' | 'freezer')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select equipment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fridge">Fridge/Refrigerator (0°C to 5°C)</SelectItem>
                      <SelectItem value="freezer">Freezer (-25°C to -18°C)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Temperature Input */}
                {equipmentType && (
                  <div className="space-y-4">
                    <label className="text-sm font-medium">Temperature (°C)</label>
                    
                    {/* Enhanced Temperature Slider */}
                    <div className="py-8">
                      <TemperatureSlider
                        value={temperature}
                        min={range.min}
                        max={range.max}
                        onChange={handleTemperatureChange}
                        isCompliant={isCurrentlyCompliant || false}
                      />
                      
                      {/* Safe Range Information */}
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <div className="text-sm font-medium text-muted-foreground mb-2">
                            Safe Temperature Range
                          </div>
                          <div className="text-lg font-bold text-green-600">
                            {range.safe[0]}°C to {range.safe[1]}°C
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {equipmentType === 'fridge' ? 'Refrigeration Temperature' : 'Freezer Temperature'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Validation Alert */}
                {showValidation && equipmentType && (
                  <Alert className={isCurrentlyCompliant ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                    <div className="flex items-center space-x-2">
                      {isCurrentlyCompliant ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                      )}
                      <AlertDescription className={isCurrentlyCompliant ? 'text-green-800' : 'text-red-800'}>
                        {isCurrentlyCompliant
                          ? `Temperature is within safe range for ${equipmentType}.`
                          : `Temperature is outside safe range for ${equipmentType}. Action required.`
                        }
                      </AlertDescription>
                    </div>
                    
                    {!isCurrentlyCompliant && (
                      <div className="mt-4 flex space-x-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleNonCompliantAction('rerecord')}
                          className={currentAction === 'rerecord' ? 'bg-blue-50 border-blue-300' : ''}
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Re-record Temperature
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleNonCompliantAction('notify_manager')}
                          className={currentAction === 'notify_manager' ? 'bg-orange-50 border-orange-300' : ''}
                        >
                          <Bell className="w-4 h-4 mr-2" />
                          Notify Manager
                        </Button>
                      </div>
                    )}
                  </Alert>
                )}

                {/* Notes */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any additional notes about this temperature check..."
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Thermometer className="w-4 h-4 mr-2" />
                  Log Temperature
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Today's Logs */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Today's Temperature Logs</span>
                </CardTitle>
                <CardDescription>
                  {todayLogs.length} temperature checks recorded today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {todayLogs.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No temperature logs recorded today
                    </p>
                  ) : (
                    todayLogs
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((log) => (
                        <div key={log.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{log.zone}</h4>
                              <p className="text-sm text-muted-foreground capitalize">
                                {log.equipmentType} • {new Date(log.date).toLocaleTimeString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className={`text-lg font-bold ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                                {log.temperature.toFixed(1)}°C
                              </div>
                              <Badge 
                                variant={log.isCompliant ? 'default' : 'destructive'}
                                className={log.isCompliant ? 'bg-green-600' : ''}
                              >
                                {log.isCompliant ? 'Compliant' : 'Non-Compliant'}
                              </Badge>
                            </div>
                          </div>
                          
                          {!log.isCompliant && log.action && (
                            <div className="pt-2 border-t">
                              <p className="text-sm text-orange-600">
                                Action: {log.action === 'notify_manager' ? 'Manager Notified' : 'Re-recorded'}
                              </p>
                            </div>
                          )}
                          
                          {log.notes && (
                            <div className="pt-2 border-t">
                              <p className="text-sm text-muted-foreground">
                                <strong>Notes:</strong> {log.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {todayLogs.filter(log => log.isCompliant).length}
                    </div>
                    <p className="text-sm text-muted-foreground">Compliant</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {todayLogs.filter(log => !log.isCompliant).length}
                    </div>
                    <p className="text-sm text-muted-foreground">Non-Compliant</p>
                  </div>
                </div>
                
                {todayLogs.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="text-center">
                      <div className="text-lg font-bold">
                        {Math.round((todayLogs.filter(log => log.isCompliant).length / todayLogs.length) * 100)}%
                      </div>
                      <p className="text-sm text-muted-foreground">Compliance Rate</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}