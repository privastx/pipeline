"use client";
import {
  CheckCircle,
  ChevronRight,
  DollarSign,
  Edit,
  Plus,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  deleteActivity,
  getActivitiesByOpportunityId,
  updateActivity,
} from "@/actions/activities";
import { updateOpportunityStage } from "@/actions/opportunities";
import { ActivityForm } from "@/components/forms/activity-form";
import { OpportunityForm } from "@/components/forms/opportunity-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Account, Activity, Opportunity } from "@/db/schema";

const stages = [
  {
    value: "qualification",
    label: "Qualification",
    color: "bg-blue-100 text-blue-800 border-blue-200",
  },
  {
    value: "presentation",
    label: "Presentation",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  {
    value: "proposal",
    label: "Proposal",
    color: "bg-orange-100 text-orange-800 border-orange-200",
  },
  {
    value: "contracting",
    label: "Contracting",
    color: "bg-purple-100 text-purple-800 border-purple-200",
  },
  {
    value: "closed_won",
    label: "Closed Won",
    color: "bg-green-100 text-green-800 border-green-200",
  },
] as const;

interface OpportunitiesClientProps {
  opportunities: Opportunity[];
  accounts: Account[];
}

export default function OpportunitiesClient({
  opportunities,
  accounts,
}: OpportunitiesClientProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(
    null,
  );
  const [editForm, setEditForm] = useState<{
    stage:
      | "qualification"
      | "presentation"
      | "proposal"
      | "contracting"
      | "closed_won";
    type: "note" | "task";
    description: string;
    status: "not_started" | "completed";
  }>({
    stage: "qualification",
    type: "note",
    description: "",
    status: "not_started",
  });

  const selected = opportunities.find((o) => o.id === selectedId);

  useEffect(() => {
    if (selectedId) {
      loadActivities();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const loadActivities = async () => {
    if (selectedId) {
      const result = await getActivitiesByOpportunityId(selectedId);
      setActivities(result);
    }
  };

  const handleStageTransition = async (
    opportunityId: string,
    newStage: string,
  ) => {
    setIsTransitioning(true);
    await updateOpportunityStage(opportunityId, newStage);
    setIsTransitioning(false);
    router.refresh();
  };

  const handleActivitySuccess = async () => {
    const result = await getActivitiesByOpportunityId(selectedId!);
    setActivities(result);
    setEditingActivityId(null);
  };

  const handleDeleteActivity = async (activityId: string) => {
    setIsDeleting(true);
    const result = await deleteActivity(activityId);
    if (result.success) {
      setActivities((prev) => prev.filter((a) => a.id !== activityId));
    }
    setIsDeleting(false);
  };

  const handleStartEdit = (activity: Activity) => {
    setEditingActivityId(activity.id);
    setEditForm({
      stage: (activity.stage || "qualification") as
        | "qualification"
        | "presentation"
        | "proposal"
        | "contracting"
        | "closed_won",
      type: (activity.type || "note") as "note" | "task",
      description: activity.description || "",
      status: (activity.status || "not_started") as "not_started" | "completed",
    });
  };

  const handleCancelEdit = () => {
    setEditingActivityId(null);
    setEditForm({
      stage: "qualification",
      type: "note",
      description: "",
      status: "not_started",
    });
  };

  const handleSaveEdit = async (activityId: string) => {
    const result = await updateActivity(activityId, {
      stage: editForm.stage,
      type: editForm.type,
      description: editForm.description,
      status: editForm.status,
    });
    if (result.success) {
      const updated = await getActivitiesByOpportunityId(selectedId!);
      setActivities(updated);
      setEditingActivityId(null);
    }
  };

  const handleToggleStatus = async (activity: Activity) => {
    const newStatus =
      activity.status === "completed" ? "not_started" : "completed";
    const result = await updateActivity(activity.id, { status: newStatus });
    if (result.success) {
      const updated = await getActivitiesByOpportunityId(selectedId!);
      setActivities(updated);
    }
  };

  const groupedActivities = stages.map((stage) => ({
    ...stage,
    activities: activities.filter((a) => a.stage === stage.value),
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Opportunities</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? (
            <>
              <ChevronRight className="h-4 w-4 mr-2" />
              Hide Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              New Opportunity
            </>
          )}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>New Opportunity</CardTitle>
          </CardHeader>
          <CardContent>
            <OpportunityForm
              accounts={accounts}
              onSuccess={() => setShowForm(false)}
            />
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              {opportunities.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No opportunities yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {opportunities.map((opp: Opportunity) => {
                    const stageInfo = stages.find((s) => s.value === opp.stage);
                    const isSelected = opp.id === selectedId;
                    return (
                      <button
                        key={opp.id}
                        onClick={() => setSelectedId(opp.id)}
                        className={`w-full text-left p-3 rounded-md transition-colors block ${
                          isSelected
                            ? "bg-accent border border-accent-foreground/10"
                            : "hover:bg-accent"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm">{opp.name}</p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${stageInfo?.color}`}
                          >
                            {stageInfo?.label}
                          </span>
                        </div>
                        {opp.totalValue && (
                          <p className="text-xs text-muted-foreground mt-1">
                            ${Number(opp.totalValue).toLocaleString()}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {!selected ? (
            <Card>
              <CardHeader>
                <CardTitle>Pipeline View</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Select an opportunity from the list to view its details.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    {selected.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    {stages.map((stage) => {
                      const isActive = stage.value === selected.stage;
                      const currentIdx = stages.findIndex(
                        (s) => s.value === selected.stage,
                      );
                      const stageIdx = stages.findIndex(
                        (s) => s.value === stage.value,
                      );
                      const isPast = stageIdx < currentIdx;
                      return (
                        <button
                          key={stage.value}
                          onClick={() =>
                            handleStageTransition(selected.id, stage.value)
                          }
                          disabled={
                            isTransitioning || stage.value === selected.stage
                          }
                          className={`flex-1 text-center px-2 py-2 rounded-md text-xs border transition-colors ${
                            isActive
                              ? stage.color
                              : isPast
                                ? "bg-muted/50 text-muted-foreground border-muted"
                                : "bg-muted text-muted-foreground border-muted hover:bg-muted/80"
                          } ${
                            !isActive &&
                            !isPast &&
                            stage.value !== selected.stage
                              ? "cursor-pointer hover:border-primary/50"
                              : ""
                          }`}
                        >
                          {stage.label}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Total Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">
                      {selected.totalValue
                        ? `$${Number(selected.totalValue).toLocaleString()}`
                        : "N/A"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Expected Close
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">
                      {selected.expectedCloseDate
                        ? new Date(
                            selected.expectedCloseDate,
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Owner
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">
                      {selected.ownerUserId || "N/A"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Account
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">
                      {selected.accountId || "N/A"}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Activities & Notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <ActivityForm
                    opportunityId={selected.id}
                    onSuccess={handleActivitySuccess}
                  />

                  {activities.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No activities yet. Add one above to get started.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {groupedActivities.map((group) => (
                        <div key={group.value}>
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs border ${group.color}`}
                            >
                              {group.label}
                              <span className="ml-1 text-xs opacity-75">
                                ({group.activities.length})
                              </span>
                            </span>
                          </div>
                          {group.activities.length === 0 ? (
                            <p className="text-xs text-muted-foreground ml-1">
                              No activities in this stage
                            </p>
                          ) : (
                            <div className="space-y-2 ml-1">
                              {group.activities.map((activity) => (
                                <ActivityItem
                                  key={activity.id}
                                  activity={activity}
                                  stage={group}
                                  isEditing={editingActivityId === activity.id}
                                  editForm={editForm}
                                  setEditForm={setEditForm}
                                  onStartEdit={() => handleStartEdit(activity)}
                                  onCancelEdit={handleCancelEdit}
                                  onSaveEdit={() => handleSaveEdit(activity.id)}
                                  onDelete={() =>
                                    handleDeleteActivity(activity.id)
                                  }
                                  onToggleStatus={() =>
                                    handleToggleStatus(activity)
                                  }
                                  isDeleting={isDeleting}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ActivityItemProps {
  activity: Activity;
  stage: { value: string; label: string; color: string };
  isEditing: boolean;
  editForm: {
    stage:
      | "qualification"
      | "presentation"
      | "proposal"
      | "contracting"
      | "closed_won";
    type: "note" | "task";
    description: string;
    status: "not_started" | "completed";
  };
  setEditForm: React.Dispatch<
    React.SetStateAction<{
      stage:
        | "qualification"
        | "presentation"
        | "proposal"
        | "contracting"
        | "closed_won";
      type: "note" | "task";
      description: string;
      status: "not_started" | "completed";
    }>
  >;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
  isDeleting: boolean;
}

function ActivityItem({
  activity,
  stage,
  isEditing,
  editForm,
  setEditForm,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  onToggleStatus,
  isDeleting,
}: ActivityItemProps) {
  return (
    <div className="p-3 rounded-md border">
      {isEditing ? (
        <div className="space-y-3">
          <div className="grid gap-2 md:grid-cols-3">
            <select
              value={editForm.stage}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  stage: e.target.value as typeof editForm.stage,
                })
              }
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {stages.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <select
              value={editForm.type}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  type: e.target.value as typeof editForm.type,
                })
              }
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="note">Note</option>
              <option value="task">Task</option>
            </select>
            <select
              value={editForm.status}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  status: e.target.value as typeof editForm.status,
                })
              }
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="not_started">Not Started</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Input
              value={editForm.description}
              onChange={(e) =>
                setEditForm({ ...editForm, description: e.target.value })
              }
              placeholder="Description"
              className="flex-1"
            />
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" onClick={onCancelEdit}>
                <X className="h-4 w-4" />
              </Button>
              <Button size="sm" onClick={onSaveEdit}>
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <Button
            size="sm"
            variant="ghost"
            onClick={onToggleStatus}
            className="flex-shrink-0 mt-0.5"
          >
            {activity.status === "completed" ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
            )}
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  activity.type === "task"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {activity.type}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  activity.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {activity.status?.replace("_", " ") || "N/A"}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs border ${stage.color}`}
              >
                {stage.label}
              </span>
            </div>
            <p
              className={`text-sm ${
                activity.status === "completed"
                  ? "line-through text-muted-foreground"
                  : ""
              }`}
            >
              {activity.description}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {activity.createdAt
                ? new Date(activity.createdAt).toLocaleString()
                : "N/A"}
            </p>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Button size="sm" variant="ghost" onClick={onStartEdit}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDelete}
              disabled={isDeleting}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
