import { Link, useLocation } from "wouter";
import { PlusIcon, MessageSquare, Settings2, Trash2 } from "lucide-react";
import { useListOpenaiConversations, useDeleteOpenaiConversation, getListOpenaiConversationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: conversations, isLoading } = useListOpenaiConversations();
  const deleteConversation = useDeleteOpenaiConversation();

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteConversation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          if (location === `/c/${id}`) {
            setLocation("/");
          }
        },
      }
    );
  };

  return (
    <div className="w-64 h-[100dvh] flex flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-4 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2 font-mono font-bold tracking-tight text-lg mb-6">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
            <div className="w-2 h-2 bg-primary-foreground rounded-full" />
          </div>
          LUMINA
        </Link>
        <Button 
          variant="secondary" 
          className="w-full justify-start gap-2 text-sm font-medium"
          onClick={() => setLocation("/")}
        >
          <PlusIcon className="w-4 h-4" />
          New Thread
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <div className="px-2 py-1.5 text-xs font-semibold text-sidebar-muted font-mono uppercase tracking-wider mb-2">
          History
        </div>
        
        {isLoading ? (
          <div className="px-3 py-2 text-sm text-sidebar-muted">Loading...</div>
        ) : conversations?.length === 0 ? (
          <div className="px-3 py-2 text-sm text-sidebar-muted italic">No threads yet</div>
        ) : (
          conversations?.map((conv) => {
            const isActive = location === `/c/${conv.id}`;
            return (
              <Link 
                key={conv.id} 
                href={`/c/${conv.id}`}
                className={`group flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                    : "hover:bg-sidebar-accent/50 text-sidebar-foreground"
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <MessageSquare className="w-4 h-4 shrink-0 opacity-50" />
                  <span className="truncate">{conv.title}</span>
                </div>
                <button
                  onClick={(e) => handleDelete(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-opacity"
                  aria-label="Delete thread"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Link>
            );
          })
        )}
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <Link 
          href="/settings"
          className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
            location === "/settings" 
              ? "bg-sidebar-accent text-sidebar-accent-foreground" 
              : "hover:bg-sidebar-accent/50 text-sidebar-foreground"
          }`}
        >
          <Settings2 className="w-4 h-4" />
          Configuration
        </Link>
      </div>
    </div>
  );
}
