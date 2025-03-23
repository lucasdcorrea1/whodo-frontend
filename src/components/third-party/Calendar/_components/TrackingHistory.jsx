// Exemplo simples
const TrackingHistory = ({ sessions }) => {
  if (!sessions || sessions.length === 0) {
    return <p>Nenhum registro de tracking.</p>;
  }
  return (
    <ul>
      {sessions.map((session, i) => {
        const start = new Date(session.startTime);
        const end = session.endTime ? new Date(session.endTime) : null;
        const durationMs = end ? (end - start) : 0;
        const durationH = (durationMs / (1000 * 60 * 60)).toFixed(2);

        return (
          <li key={i}>
            Início: {start.toLocaleString()}
            {end && (
              <>
                {' '} | Fim: {end.toLocaleString()}
                {' '} | Duração: {durationH}h
              </>
            )}
            {!end && ' | Em andamento...'}
          </li>
        );
      })}
    </ul>
  );
}

export default TrackingHistory;
