function AgentPanel() {
  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">DELIVERY OPERATIONS</p>
          <h1>Agent panel</h1>
          <p className="muted-copy">Your delivery workspace is ready.</p>
        </div>
        <span className="agent-live"><span /> Agent access</span>
      </div>
      <div className="panel empty-state agent-empty-state">
        <span className="empty-icon">✓</span>
        <h2>Welcome to SwiftParcel</h2>
        <p className="muted-copy">Parcel status updates will be available when the Task 2 API is connected.</p>
      </div>
    </section>
  );
}

export default AgentPanel;
