"use client";

import { FontDebugger } from '@/components/debug/font-debugger';
import { ExportTest } from '@/components/debug/export-test';
import { FontTest } from '@/components/debug/font-test';
import { FontRenderTest } from '@/components/debug/font-render-test';
import { ExportWithFontTest } from '@/components/debug/export-with-font-test';
import { FontDebugAdvanced } from '@/components/debug/font-debug-advanced';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DebugPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Debug Tools
          </h1>
          <p className="text-slate-600 mt-2">
            Debug font loading, export functionality, and rendering issues
          </p>
        </div>

        <Tabs defaultValue="font-debug" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="font-debug">Font Debugger</TabsTrigger>
            <TabsTrigger value="export-test">Export Test</TabsTrigger>
            <TabsTrigger value="font-test">Font Test</TabsTrigger>
            <TabsTrigger value="font-render">Font Render</TabsTrigger>
            <TabsTrigger value="export-font">Export Font</TabsTrigger>
            <TabsTrigger value="font-advanced">Advanced</TabsTrigger>
          </TabsList>

          <TabsContent value="font-debug" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Font Debugger</CardTitle>
              </CardHeader>
              <CardContent>
                <FontDebugger />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export-test" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Export Test</CardTitle>
              </CardHeader>
              <CardContent>
                <ExportTest />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="font-test" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Font Test</CardTitle>
              </CardHeader>
              <CardContent>
                <FontTest />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="font-render" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Font Render Test</CardTitle>
              </CardHeader>
              <CardContent>
                <FontRenderTest />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export-font" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Export with Font Test</CardTitle>
              </CardHeader>
              <CardContent>
                <ExportWithFontTest />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="font-advanced" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Advanced Font Debug</CardTitle>
              </CardHeader>
              <CardContent>
                <FontDebugAdvanced />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 