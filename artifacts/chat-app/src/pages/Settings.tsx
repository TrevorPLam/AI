import { Sidebar } from "@/components/Sidebar";

export default function Settings() {
  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-mono font-bold tracking-tight mb-2">Configuration</h1>
            <p className="text-muted-foreground text-[15px]">Manage your Lumina terminal settings and preferences.</p>
          </div>

          <div className="space-y-6">
            <div className="border border-border rounded-xl bg-card overflow-hidden">
              <div className="p-6 border-b border-border">
                <h2 className="text-lg font-semibold mb-1">Model Info</h2>
                <p className="text-sm text-muted-foreground">Information about the active neural engine.</p>
              </div>
              <div className="p-6 bg-secondary/30 space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm font-medium">Provider</span>
                  <span className="text-sm font-mono text-muted-foreground">Replit AI Integrations (OpenAI)</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm font-medium">Model</span>
                  <span className="text-sm font-mono text-primary">gpt-5.4</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium">Status</span>
                  <span className="text-sm font-mono text-[#00E5FF] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />
                    ONLINE
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-xl bg-card overflow-hidden opacity-60">
              <div className="p-6 border-b border-border">
                <h2 className="text-lg font-semibold mb-1">Appearance</h2>
                <p className="text-sm text-muted-foreground">Theme settings are locked to terminal mode.</p>
              </div>
              <div className="p-6 bg-secondary/30">
                <p className="text-sm font-mono text-muted-foreground">/* Lumina is permanently optimized for dark mode */</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
