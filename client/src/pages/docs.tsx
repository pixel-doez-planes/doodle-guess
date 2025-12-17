import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Gamepad2, 
  Timer, 
  Lightbulb, 
  SkipForward, 
  Trophy,
  Palette,
  Database,
  Code,
  FileText,
  ArrowLeft
} from "lucide-react";

export default function Docs() {
  return (
    <div className="min-h-screen bg-background" data-testid="docs-page">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Game
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-docs-title">Doodle Guess Documentation</h1>
          <p className="text-lg text-muted-foreground">
            A solo drawing guessing game inspired by Gartic Phone
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5" />
                Game Modes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-1">Normal Mode</h3>
                  <p className="text-sm text-muted-foreground mb-2">Standard gameplay experience</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">10 rounds</Badge>
                    <Badge variant="secondary">60s timer</Badge>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-1">Speed Round</h3>
                  <p className="text-sm text-muted-foreground mb-2">Fast-paced action</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">20 rounds</Badge>
                    <Badge variant="secondary">20s timer</Badge>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-1">Endless Mode</h3>
                  <p className="text-sm text-muted-foreground mb-2">Marathon challenge</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">1000 rounds</Badge>
                    <Badge variant="secondary">60s timer</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Scoring System
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Your score is calculated based on how quickly you guess correctly and how many hints you use.
              </p>
              <div className="p-4 bg-muted/50 rounded-lg font-mono text-sm">
                Score = max(100 - (attempts-1) x 10 - hints x 15, 10)
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500 dark:bg-green-400" />
                  <span className="text-sm">Base points: 100</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500 dark:bg-yellow-400" />
                  <span className="text-sm">Per wrong guess: -10</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 dark:bg-red-400" />
                  <span className="text-sm">Per hint used: -15</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Hints
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Stuck on a drawing? Use hints to reveal letters!
                </p>
                <ul className="text-sm space-y-2">
                  <li className="flex items-center gap-2">
                    <Badge variant="outline">3</Badge>
                    <span>Maximum hints per round</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline">1-2</Badge>
                    <span>Letters revealed per hint</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SkipForward className="h-5 w-5" />
                  Skips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Too difficult? Skip to the next drawing.
                </p>
                <ul className="text-sm space-y-2">
                  <li className="flex items-center gap-2">
                    <Badge variant="outline">3</Badge>
                    <span>Maximum skips per game</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline">0</Badge>
                    <span>Points earned when skipping</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-5 w-5" />
                Timer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Each round has a time limit. If time runs out, you automatically move to the next drawing 
                with 0 points for that round. The timer is controlled by the server to ensure fair play.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Drawing Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {["Animals", "Food", "Objects", "Nature", "Sports", "Vehicles", "Buildings", "Shapes", "Letters", "Numbers", "Patterns"].map((cat) => (
                  <Badge key={cat} variant="secondary">{cat}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Separator className="my-8" />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Drawing Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">100</div>
                  <div className="text-sm text-muted-foreground">Hand-crafted drawings</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">171</div>
                  <div className="text-sm text-muted-foreground">Procedural drawings</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">5000+</div>
                  <div className="text-sm text-muted-foreground">Database drawings</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                Technical Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-2">Frontend</h4>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline">React</Badge>
                    <Badge variant="outline">TypeScript</Badge>
                    <Badge variant="outline">Tailwind CSS</Badge>
                    <Badge variant="outline">shadcn/ui</Badge>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Backend</h4>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline">Express</Badge>
                    <Badge variant="outline">PostgreSQL</Badge>
                    <Badge variant="outline">Drizzle ORM</Badge>
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <h4 className="font-medium mb-2">Drawing Format</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Drawings use SVG path data format with commands like M (move), L (line), Q (curve), and A (arc).
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                API Endpoints
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Method</th>
                      <th className="text-left py-2 font-medium">Endpoint</th>
                      <th className="text-left py-2 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="py-2"><Badge variant="default">POST</Badge></td>
                      <td className="py-2 font-mono text-xs">/api/game/start</td>
                      <td className="py-2 text-muted-foreground">Start a new game</td>
                    </tr>
                    <tr>
                      <td className="py-2"><Badge variant="secondary">GET</Badge></td>
                      <td className="py-2 font-mono text-xs">/api/drawings/:id</td>
                      <td className="py-2 text-muted-foreground">Get a drawing</td>
                    </tr>
                    <tr>
                      <td className="py-2"><Badge variant="default">POST</Badge></td>
                      <td className="py-2 font-mono text-xs">/api/game/guess</td>
                      <td className="py-2 text-muted-foreground">Submit a guess</td>
                    </tr>
                    <tr>
                      <td className="py-2"><Badge variant="default">POST</Badge></td>
                      <td className="py-2 font-mono text-xs">/api/game/hint</td>
                      <td className="py-2 text-muted-foreground">Request a hint</td>
                    </tr>
                    <tr>
                      <td className="py-2"><Badge variant="default">POST</Badge></td>
                      <td className="py-2 font-mono text-xs">/api/game/skip</td>
                      <td className="py-2 text-muted-foreground">Skip drawing</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Built with Replit
        </div>
      </div>
    </div>
  );
}
