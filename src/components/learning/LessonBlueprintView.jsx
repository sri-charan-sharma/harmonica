import React from 'react';
import { Check, CheckCircle2, Compass, Layers, Lock, Target, Wrench } from 'lucide-react';
import MasteryBadge from './MasteryBadge';

export default function LessonBlueprintView({
  lesson,
  domain,
  moduleItem,
  lessonState,
  lockCheck = { unlocked: true, reason: '' },
  difficultyMatch,
  prerequisiteTitles = [],
  onCompleteLesson,
}) {
  if (!lesson) return null;
  const isDone = lessonState?.status === 'completed' || lessonState?.status === 'mastered';
  const isLocked = lockCheck && !lockCheck.unlocked;

  return (
    <div className="blueprint-stage">
      <div className="blueprint-meta-row">
        <span className="blueprint-chip">{domain?.title}</span>
        <span className="blueprint-chip">{moduleItem?.title}</span>
        <span className="blueprint-chip">{lesson.difficulty}</span>
        {difficultyMatch?.isPreferred && (
          <span className="blueprint-chip is-preferred">Matches Your Level</span>
        )}
        <MasteryBadge status={lessonState?.status || 'not_started'} />
      </div>

      {prerequisiteTitles.length > 0 && (
        <div className="blueprint-prereq-bar">
          <span>Prerequisite Lessons:</span>
          <strong>{prerequisiteTitles.join(' • ')}</strong>
        </div>
      )}

      <div className="blueprint-grid">
        <section className="panel-card blueprint-card">
          <div className="blueprint-card-head">
            <Layers size={15} />
            <h3>Concepts Covered ({lesson.concepts?.length || 0})</h3>
          </div>
          <div className="blueprint-concept-list">
            {(lesson.concepts || []).map((c) => (
              <div key={c.id} className="blueprint-concept-item">
                <strong>{c.title}</strong>
                <p>{c.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card blueprint-card">
          <div className="blueprint-card-head">
            <Target size={15} />
            <h3>Learning Objectives</h3>
          </div>
          <ul className="blueprint-list">
            {(lesson.objectives || []).map((obj) => (
              <li key={obj.objective_id || obj.id}>{obj.learning_objective}</li>
            ))}
          </ul>

          <div className="blueprint-card-head blueprint-subhead">
            <Compass size={15} />
            <h3>Interactive Demonstration</h3>
          </div>
          <p className="blueprint-body-copy">{lesson.interactive_demo}</p>
        </section>

        <section className="panel-card blueprint-card">
          <div className="blueprint-card-head">
            <Wrench size={15} />
            <h3>Practical Exercises</h3>
          </div>
          <ul className="blueprint-list">
            {(lesson.exercises || []).map((ex) => (
              <li key={ex.exercise_id || ex.id}>{ex.exercise_idea}</li>
            ))}
          </ul>

          <div className="blueprint-card-head blueprint-subhead">
            <CheckCircle2 size={15} />
            <h3>Assessment Criteria</h3>
          </div>
          <p className="blueprint-body-copy">{lesson.assessment_criteria}</p>
        </section>
      </div>

      <div className="blueprint-footer-actions">
        <button
          type="button"
          className={`btn ${isDone ? 'btn-secondary' : 'btn-primary'}`}
          disabled={isLocked}
          title={isLocked ? lockCheck.reason : ''}
          onClick={() => {
            if (isLocked) return;
            onCompleteLesson?.(lesson.id);
          }}
        >
          {isLocked ? (
            <>
              <Lock size={15} /> {lockCheck.reason || 'Complete prerequisites to unlock'}
            </>
          ) : isDone ? (
            <>
              <Check size={15} /> Lesson Completed
            </>
          ) : (
            <>
              <CheckCircle2 size={15} /> Mark Lesson Completed
            </>
          )}
        </button>
      </div>
    </div>
  );
}
