import { AddAreaForm } from './addareaform';

export function AreaMain() {
  return (
    <div>
      <div className="inner-page-title">
        <h3>New Area</h3>
      </div>
      <div className="inner-page-container flex flex-wrap">
        <div className="content-area">
          <AddAreaForm />
        </div>
        <div className="side-advertise"></div>
      </div>
    </div>
  );
}
