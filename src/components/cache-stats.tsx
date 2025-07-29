import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Trash2, Database } from "lucide-react";
import { cacheManager } from "@/lib/cache-manager";

export const CacheStats = () => {
  const [stats, setStats] = useState(cacheManager.getStats());
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(cacheManager.getStats());
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const handleClearCache = () => {
    cacheManager.clear();
    setStats(cacheManager.getStats());
  };

  const handleCleanup = () => {
    cacheManager.cleanup();
    setStats(cacheManager.getStats());
  };

  if (!isVisible) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 left-4 z-50"
      >
        <Database className="mr-2 h-4 w-4" />
        Cache Stats
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 left-4 w-80 z-50 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center justify-between">
          <span>Cache Statistics</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsVisible(false)}
          >
            ×
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="text-center">
            <div className="font-semibold">Total</div>
            <Badge variant="outline">{stats.total}</Badge>
          </div>
          <div className="text-center">
            <div className="font-semibold">Valid</div>
            <Badge variant="default" className="bg-green-500">
              {stats.valid}
            </Badge>
          </div>
          <div className="text-center">
            <div className="font-semibold">Expired</div>
            <Badge variant="destructive">{stats.expired}</Badge>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCleanup}
            className="flex-1"
          >
            <RefreshCw className="mr-1 h-3 w-3" />
            Cleanup
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={handleClearCache}
            className="flex-1"
          >
            <Trash2 className="mr-1 h-3 w-3" />
            Clear All
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}; 