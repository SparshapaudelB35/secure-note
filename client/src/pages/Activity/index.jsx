import { useEffect, useState } from "react";
import { Icon } from "../../components/ui";
import { activityService } from "../../services/activity.service";
import { formatDate } from "../../utils/formatDate";
import { PageHeading } from "../PagePrimitives";

export function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    activityService
      .list()
      .then((response) => setActivities(response.data.items))
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="Security & history"
        title="Activity log"
        text="A clear record of actions across your SecureNote account."
      />
      <div className="activity-layout">
        <section className="panel">
          <div className="panel__head">
            <div>
              <h3>Account activity</h3>
              <p>Recent events from all devices</p>
            </div>
          </div>
          {error && <p className="field__error">{error}</p>}
          <div className="activity-list timeline">
            {activities.length ? (
              activities.map((activity) => (
                <div key={activity.id}>
                  <span className="blue">
                    <Icon name="activity" />
                  </span>
                  <p>
                    <strong>{activity.action}</strong>
                    <small>
                      {activity.description || activity.resourceType || "Account activity"}
                    </small>
                  </p>
                  <time>{formatDate(activity.createdAt)}</time>
                </div>
              ))
            ) : (
              <p>No activity has been recorded yet.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
