import React from 'react';

type NotePropsType = {
  description: React.ReactElement;
};

const Note: React.FC<NotePropsType> = ({ description }) => {
  return (
    <div
      style={{
        backgroundColor: "rgba(74, 222, 128, 0.07)",
        border: "1px solid rgba(74, 222, 128, 0.2)",
        borderLeft: "3px solid #4ade80",
        borderRadius: "6px",
        padding: "8px 14px",
        marginTop: "10px",
        marginBottom: "4px",
        color: "rgba(255,255,255,0.7)",
        fontSize: "12px",
        lineHeight: 1.5,
      }}
    >
      {description}
    </div>
  );
};

export default Note;
