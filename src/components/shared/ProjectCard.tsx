import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { ProjectWithNGO } from '@/types/index';
import { Calendar, Target, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface ProjectCardProps {
  project: ProjectWithNGO;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const progress = (project.raised_amount / project.target_amount) * 100;
  const daysLeft = project.end_date
    ? Math.max(0, Math.ceil((new Date(project.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{project.project_name}</CardTitle>
          <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
            {project.status}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">{project.project_description}</CardDescription>
        {project.ngo && (
          <p className="text-sm text-muted-foreground mt-2">
            by <Link to={`/ngos/${project.ngo.id}`} className="text-primary hover:underline">{project.ngo.ngo_name}</Link>
          </p>
        )}
      </CardHeader>

      <CardContent className="flex-grow space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress.toFixed(1)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Raised</span>
            <span className="font-semibold">${project.raised_amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Target</span>
            <span className="font-semibold">${project.target_amount.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {format(new Date(project.start_date), 'MMM d, yyyy')}
          </div>
          {daysLeft !== null && project.status === 'active' && (
            <div className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              {daysLeft} days left
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        <Button asChild className="w-full">
          <Link to={`/projects/${project.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
