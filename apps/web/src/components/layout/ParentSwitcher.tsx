import { ChevronsUpDownIcon, LogOutIcon, PlusIcon } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useParentId } from "@/hooks/use-parent-id";
import { useSignOut } from "@/hooks/use-session";
import { useApiQuery } from "@/lib/api/hooks";

/** "/p/par_1/alerts" -> "alerts", so switching parent keeps the reader on the same screen. */
function currentSection(pathname: string): string {
  return pathname.split("/")[3] ?? "today";
}

/** Shows whose dashboard this is; switches parent, adds one, or signs out. */
export function ParentSwitcher() {
  const parentId = useParentId();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const signOut = useSignOut();
  const parents = useApiQuery("parents.list", {});

  if (parents.isPending) return <Skeleton className="h-12 w-full" aria-label="Loading parents" />;

  const current = parents.data?.find((parent) => parent.id === parentId);
  const heading = current ? `${current.addressAs}, ${current.city}` : "Your parents";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto w-full justify-between px-3 py-2 text-left whitespace-normal"
        >
          <span>
            <span className="block text-xs text-ink-soft">Looking after</span>
            <span className="block text-base font-medium text-ink">{heading}</span>
          </span>
          <ChevronsUpDownIcon aria-hidden className="text-ink-soft" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {parents.isError ? (
          <DropdownMenuLabel className="font-normal text-ink-soft">
            Your parents could not load. Reload the page to try again.
          </DropdownMenuLabel>
        ) : (
          <DropdownMenuRadioGroup
            value={parentId}
            onValueChange={(id) => void navigate(`/p/${id}/${currentSection(pathname)}`)}
          >
            {parents.data.map((parent) => (
              <DropdownMenuRadioItem key={parent.id} value={parent.id}>
                {parent.name} ({parent.addressAs})
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void navigate("/onboarding")}>
          <PlusIcon aria-hidden />
          Add a parent
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={signOut}>
          <LogOutIcon aria-hidden />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
