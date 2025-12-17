import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Search, Grid, List } from "lucide-react";

interface Drawing {
  id: number;
  answer: string;
  hints: string[];
  category: string;
  difficulty: string;
  pathData: string;
}

export default function DrawingsViewer() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const pageSize = 24;

  const { data, isLoading } = useQuery<{ drawings: Drawing[]; total: number; categories: string[] }>({
    queryKey: ["/api/admin/drawings", page, search, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      const res = await fetch(`/api/admin/drawings?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch drawings");
      return res.json();
    },
  });

  const drawings = data?.drawings || [];
  const total = data?.total || 0;
  const categories = data?.categories || [];
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="min-h-screen bg-background p-6" data-testid="drawings-viewer-page">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Drawings Viewer</h1>
          <p className="text-muted-foreground" data-testid="text-drawings-count">
            {total} drawings available
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by answer..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
              </div>
              
              <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
                <SelectTrigger className="w-[180px]" data-testid="select-category">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex gap-1">
                <Button
                  size="icon"
                  variant={viewMode === "grid" ? "default" : "outline"}
                  onClick={() => setViewMode("grid")}
                  data-testid="button-grid-view"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant={viewMode === "list" ? "default" : "outline"}
                  onClick={() => setViewMode("list")}
                  data-testid="button-list-view"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="aspect-square bg-muted rounded" />
                  <div className="h-4 bg-muted rounded mt-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {drawings.map((drawing) => (
              <Card key={drawing.id} className="overflow-hidden" data-testid={`card-drawing-${drawing.id}`}>
                <CardContent className="p-3">
                  <div className="aspect-square bg-card border rounded flex items-center justify-center mb-2">
                    <svg viewBox="0 0 300 300" className="w-full h-full">
                      <path
                        d={drawing.pathData}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-sm truncate" data-testid={`text-answer-${drawing.id}`}>
                      {drawing.answer}
                    </p>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {drawing.category}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <div className="divide-y">
              {drawings.map((drawing) => (
                <div key={drawing.id} className="flex items-center gap-4 p-4" data-testid={`row-drawing-${drawing.id}`}>
                  <div className="w-16 h-16 bg-card border rounded flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 300 300" className="w-full h-full">
                      <path
                        d={drawing.pathData}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium" data-testid={`text-answer-${drawing.id}`}>{drawing.answer}</p>
                    <p className="text-sm text-muted-foreground">ID: {drawing.id}</p>
                  </div>
                  <Badge variant="secondary">{drawing.category}</Badge>
                  <Badge variant="outline">{drawing.difficulty}</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground px-4" data-testid="text-page-info">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              data-testid="button-next-page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
