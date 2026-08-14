import React from 'react';

export default function ThrowResult({ lastThrow }) {
  if (!lastThrow) return <div className="throw-result empty">No throws yet</div>;
  return (
    <div className="throw-result">
      <h4>Last Throw</h4>
      <div>Rolled {lastThrow.count}d{lastThrow.sides} = {lastThrow.rolls.join(', ')} + {lastThrow.modifier}</div>
      <div><strong>Total: {lastThrow.total}</strong></div>
    </div>
  );
}
