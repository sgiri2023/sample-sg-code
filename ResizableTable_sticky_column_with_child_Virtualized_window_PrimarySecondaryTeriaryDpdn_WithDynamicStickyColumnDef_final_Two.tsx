import React, { useState, useRef, useEffect, useCallback } from "react";
import type { UIEvent } from "react";
import { Select, MenuItem, TextField, Button, Checkbox } from "@mui/material";
import { CustomSelect } from "./CustomSelect";
import { taxonomyData } from "./data";

interface Column {
  id: string;
  label: string;
  minWidth?: number;
  width?: number;
  isResizable?: boolean;
  isSticky?: boolean;
}

interface RowData {
  id: number;
  name: string;
  email: string;
  role: string;
  age: number;
  primaryId: string;
  secondaryId: string;
  tertiaryId: string;
  userNote: string;
  children: RowData[];
}

const data: RowData[] = Array.from({ length: 150 }, (_, i) => ({
  id: i + 1,
  name: `Name ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: i % 2 === 0 ? "Admin" : "User",
  age: i + 1,
  primaryId: "6fe9ff61-01d2-43ad-a88c-0fff1de1cbdb",
  secondaryId: "bab0e465-e0f9-4a35-a1a8-b7920ff5d3ff",
  tertiaryId: "59287ffb-f53e-4656-9a20-6f642c94bfc5",
  userNote: "",
  children: [
    {
      id: (i + 1) * 100 + 1,
      name: `Child of Name ${i + 1} - 1`,
      email: `child1_user${i + 1}@example.com`,
      role: "User",
      age: 5,
      primaryId: "6fe9ff61-01d2-43ad-a88c-0fff1de1cbdb",
      secondaryId: "bab0e465-e0f9-4a35-a1a8-b7920ff5d3ff",
      tertiaryId: "59287ffb-f53e-4656-9a20-6f642c94bfc5",
      userNote: "Child note 1",
      children: [],
    },
  ],
}));

const ROW_HEIGHT = 72;
const EXPANDED_HEIGHT = 97;
const BUFFER_ROWS = 5;

const { primaryList, secondaryList, tertiaryList } = taxonomyData;

const ResizableDivTable: React.FC = () => {
  const [columns, setColumns] = useState<Column[]>([
    {
      id: "checkbox",
      label: "CH",
      minWidth: 42,
      width: 42,
      isResizable: false,
      isSticky: true,
    },
    {
      id: "id",
      label: "ID",
      minWidth: 80,
      width: 80,
      isResizable: false,
      isSticky: true,
    },
    { id: "name", label: "Name", minWidth: 150, width: 150, isSticky: true },
    { id: "email", label: "Email", minWidth: 200, width: 250 },
    { id: "pl_bl", label: "P&L/Balance", minWidth: 200, width: 250 },
    { id: "primaryId", label: "Primary Tax", minWidth: 200, width: 250 },
    { id: "secondaryId", label: "Secondary Tax", minWidth: 200, width: 250 },
    { id: "tertiaryId", label: "Tertiary Tax", minWidth: 200, width: 250 },
    { id: "userNote", label: "User Note", minWidth: 200, width: 250 },
    { id: "role", label: "Role", minWidth: 120, width: 180 },
    { id: "age", label: "Age", minWidth: 80, width: 80, isSticky: false },
  ]);

  const [rows, setRows] = useState<RowData[]>(data);

  const [resizingCol, setResizingCol] = useState<string | null>(null);
  const startX = useRef<number>(0);
  const startWidth = useRef<number>(0);

  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);

  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(800);

  const handleMouseDown = (
    e: React.MouseEvent<HTMLDivElement>,
    colId: string,
    colWidth: number
  ) => {
    setResizingCol(colId);
    startX.current = e.clientX;
    startWidth.current = colWidth;
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!resizingCol) return;
    const diff = e.clientX - startX.current;
    setColumns((prev) =>
      prev.map((col) =>
        col.id === resizingCol
          ? {
              ...col,
              width: Math.max(col.minWidth ?? 80, startWidth.current + diff),
            }
          : col
      )
    );
  };

  const handleMouseUp = () => {
    setResizingCol(null);
  };

  const toggleExpand = (rowIndex: number) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(rowIndex)) newSet.delete(rowIndex);
      else newSet.add(rowIndex);
      return newSet;
    });
  };

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      setViewportHeight(container.clientHeight);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  });

  // const handleChange = (index: number, field: keyof RowData, value: string) => {
  //   console.log("Tax option index: ", index, field, value);
  //   setRows((prev) =>
  //     prev.map((row, i) =>
  //       i === index
  //         ? {
  //             ...row,
  //             [field]: value,
  //             ...(field === "primaryId"
  //               ? { secondaryId: "", tertiaryId: "" }
  //               : field === "secondaryId"
  //               ? { tertiaryId: "" }
  //               : {}),
  //           }
  //         : row
  //     )
  //   );
  // };

  const handleChange = useCallback(
    (index: number, field: keyof RowData, value: string) => {
      console.log("Tax option index: ", index, field, value);
      setRows((prev) =>
        prev.map((row, i) =>
          i === index
            ? {
                ...row,
                [field]: value,
                ...(field === "primaryId"
                  ? { secondaryId: "", tertiaryId: "" }
                  : field === "secondaryId"
                  ? { tertiaryId: "" }
                  : {}),
              }
            : row
        )
      );
    },
    [] // dependencies - if setRows is from useState, it's stable, so [] is fine
  );

  const handleNoteChange = (index: number, value: string) => {
    console.log("UserNote: ", index, value);
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, userNote: value } : row))
    );
  };

  // === Child Row

  const handleAddChildRow = (parentIndex: number) => {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i === parentIndex) {
          const newChild: RowData = {
            id: Date.now(), // unique id
            name: `Child of ${row.name}`,
            email: `child${row.id}@example.com`,
            role: "User",
            age: 0,
            primaryId: "",
            secondaryId: "",
            tertiaryId: "",
            userNote: "",
            children: [],
          };
          return {
            ...row,
            children: [...row.children, newChild],
          };
        }
        return row;
      })
    );
  };

  const getStickyStyle = (colIndex: number): React.CSSProperties => {
    // extra offset for padding + border (in px)
    const CELL_OFFSET = 17; // left and right padding and border width
    const column = columns[colIndex];
    if (!column.isSticky) return {};

    let style: React.CSSProperties = {
      position: "sticky",
      zIndex: 6,
      background: "#f7f7f7",
    };

    // LEFT sticky group (all before are sticky)
    if (columns.slice(0, colIndex).every((c) => c.isSticky)) {
      const left = columns
        .slice(0, colIndex)
        .reduce(
          (sum, c) => sum + (c.width || c.minWidth || 0) + CELL_OFFSET,
          0
        );
      style.left = left;
    }
    // RIGHT sticky group (all after are sticky)
    else if (columns.slice(colIndex + 1).every((c) => c.isSticky)) {
      const right = columns
        .slice(colIndex + 1)
        .reduce(
          (sum, c) => sum + (c.width || c.minWidth || 0) + CELL_OFFSET,
          0
        );
      style.right = right;
    }

    return style;
  };

  // --- Virtualization calculations ---
  const rowHeights: number[] = rows.map((_, i) =>
    expandedRows.has(i) ? EXPANDED_HEIGHT : ROW_HEIGHT
  );

  const totalHeight = rowHeights.reduce((a, b) => a + b, 0);

  let sum = 0;
  let startIndex = 0;
  for (let i = 0; i < rowHeights.length; i++) {
    if (sum + rowHeights[i] > scrollTop) {
      startIndex = i;
      break;
    }
    sum += rowHeights[i];
  }

  let endIndex = startIndex;
  let visibleHeight = 0;
  while (
    endIndex < rowHeights.length &&
    visibleHeight < viewportHeight + BUFFER_ROWS * ROW_HEIGHT
  ) {
    visibleHeight += rowHeights[endIndex];
    endIndex++;
  }

  const offsetY = sum;
  // const visibleRows = data;
  const visibleRows = rows.slice(startIndex, endIndex);

  // console.log("Rows: ", visibleRows);
  return (
    <div>
      {"Visible Item: "} {visibleRows.length} {"/"} {rows.length} {"From: "}{" "}
      {visibleRows[0].id} {"To: "} {visibleRows[visibleRows.length - 1].id}
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: `${viewportHeight}px`,
          overflow: "auto",
          border: "1px solid red",
        }}
        onScroll={handleScroll}
      >
        {/* Virtual total height wrapper */}
        <div
          style={{
            height: totalHeight,
            position: "relative",
            display: "inline-block",
            minWidth: "100%",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              borderBottom: "2px solid #ccc",
              position: "sticky",
              top: 0,
              background: "#f7f7f7",
              zIndex: 5,
            }}
          >
            {columns.map((col, index) => {
              const stickyStyle: React.CSSProperties = getStickyStyle(index);
              return (
                <div
                  key={col.id}
                  style={{
                    width: col.width,
                    minWidth: col.minWidth,
                    padding: "8px",
                    borderRight: "1px solid #ddd",
                    fontWeight: "bold",
                    position: "relative",
                    flexShrink: 0,
                    ...stickyStyle,
                  }}
                >
                  {col.id === "checkbox" ? (
                    <Checkbox
                    // checked={isSelected(row.id)}
                    // onChange={() => handleSelect(row.id)}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <span>{col.label}</span>
                    </div>
                  )}
                  {col.isResizable === false ? null : (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        width: "3px",
                        cursor: "col-resize",
                        userSelect: "none",
                        height: "100%",
                      }}
                      onMouseDown={(e) =>
                        handleMouseDown(e, col.id, col.width ?? 150)
                      }
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background =
                          "rgba(68, 69, 70, 0.4)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Visible Rows */}
          <div style={{ transform: `translateY(${offsetY}px)` }}>
            {visibleRows.map((row, i) => {
              const rowIndex = startIndex + i;
              const isExpanded = expandedRows.has(rowIndex);
              return (
                <div
                  key={rowIndex}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    borderBottom: "1px solid #eee",
                  }}
                >
                  <div style={{ display: "flex" }}>
                    {columns.map((col, index) => {
                      const stickyStyle: React.CSSProperties =
                        getStickyStyle(index);

                      return (
                        <div
                          key={col.id}
                          style={{
                            width: col.width,
                            minWidth: col.minWidth,
                            padding: "8px",
                            borderRight: "1px solid #f0f0f0",
                            flexShrink: 0,
                            ...stickyStyle,
                          }}
                        >
                          {col.id === "primaryId" ||
                          col.id === "secondaryId" ||
                          col.id === "tertiaryId" ||
                          col.id === "userNote" ||
                          col.id === "children" ||
                          col.id === "pl_bl" ||
                          col.id === "checkbox"
                            ? null
                            : String(
                                row[col.id as keyof Omit<RowData, "children">]
                              )}

                          {col.id === "checkbox" && (
                            <Checkbox
                            // checked={isSelected(row.id)}
                            // onChange={() => handleSelect(row.id)}
                            />
                          )}
                          {col.id === "id" && (
                            <button
                              onClick={() => toggleExpand(rowIndex)}
                              style={{
                                marginLeft: "8px",
                                cursor: "pointer",
                                border: "none",
                                background: "transparent",
                              }}
                            >
                              {isExpanded ? "➖" : "➕"}
                            </button>
                          )}

                          {col.id === "pl_bl" && (
                            <Select labelId="fruit-label" defaultValue="apple">
                              <MenuItem value="apple">P&L</MenuItem>
                              <MenuItem value="banana">Balance Sheet</MenuItem>
                            </Select>
                          )}

                          {col.id === "primaryId" && (
                            <CustomSelect
                              value={row.primaryId}
                              options={primaryList}
                              onChange={(newValue: string) =>
                                handleChange(rowIndex, "primaryId", newValue)
                              }
                            />
                          )}

                          {col.id === "secondaryId" && (
                            <CustomSelect
                              value={row.secondaryId}
                              options={secondaryList[row.primaryId]}
                              onChange={(newValue: string) =>
                                handleChange(rowIndex, "secondaryId", newValue)
                              }
                              disabled={!row.primaryId}
                            />
                          )}

                          {col.id === "tertiaryId" && (
                            <CustomSelect
                              value={row.tertiaryId}
                              options={tertiaryList[row.secondaryId]}
                              onChange={(newValue: string) =>
                                handleChange(rowIndex, "tertiaryId", newValue)
                              }
                              disabled={!row.secondaryId}
                            />
                          )}

                          {col.id === "userNote" && (
                            <TextField
                              variant="outlined"
                              size="small"
                              placeholder="Enter note"
                              value={row.userNote || ""}
                              onChange={(e) =>
                                handleNoteChange(rowIndex, e.target.value)
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {isExpanded && (
                    <div
                      style={{
                        padding: "8px 0px",
                        background: "#fd9b9b",
                        borderTop: "1px solid #ddd",
                        minHeight: "80px",
                      }}
                    >
                      <div>
                        <b>Details:</b> Extra info for {row.name} (Row{" "}
                        {rowIndex + 1}) {" - "} {row.children.length}
                      </div>

                      <div>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => handleAddChildRow(rowIndex)}
                        >
                          Add Row
                        </Button>
                      </div>

                      {/* Header */}
                      <div
                        style={{
                          display: "flex",
                          borderBottom: "2px solid #ccc",
                          background: "#f7f7f7",
                        }}
                      >
                        {columns.map((col, index) => {
                          return (
                            <div
                              key={col.id}
                              style={{
                                width: col.width,
                                minWidth: col.minWidth,
                                padding: "8px",
                                borderRight: "1px solid #ddd",
                                fontWeight: "bold",
                                position: "relative",
                                flexShrink: 0,
                              }}
                            >
                              {col.label}
                            </div>
                          );
                        })}
                      </div>

                      {/* Child Rows */}

                      {row.children.length > 0 && (
                        <div>
                          {row.children.map((child, ci) => (
                            <div
                              key={child.id}
                              style={{
                                display: "flex",
                                borderBottom: "1px solid #ddd",
                                background: "#fafafa",
                              }}
                            >
                              {columns.map((col) => (
                                <div
                                  key={col.id}
                                  style={{
                                    width: col.width,
                                    minWidth: col.minWidth,
                                    padding: "8px",
                                    borderRight: "1px solid #eee",
                                  }}
                                >
                                  {col.id === "primaryId" ? (
                                    <Select
                                      value={child.primaryId}
                                      onChange={(e) => {
                                        setRows((prev) =>
                                          prev.map((r, i) =>
                                            i === rowIndex
                                              ? {
                                                  ...r,
                                                  children: r.children.map(
                                                    (c, j) =>
                                                      j === ci
                                                        ? {
                                                            ...c,
                                                            primaryId:
                                                              e.target.value,
                                                            secondaryId: "",
                                                            tertiaryId: "",
                                                          }
                                                        : c
                                                  ),
                                                }
                                              : r
                                          )
                                        );
                                      }}
                                    >
                                      {primaryList.map((opt) => (
                                        <MenuItem key={opt.id} value={opt.id}>
                                          {opt.label}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  ) : col.id === "secondaryId" ? (
                                    <Select value={child.secondaryId}>
                                      {(
                                        secondaryList[child.primaryId] || []
                                      ).map((opt) => (
                                        <MenuItem key={opt.id} value={opt.id}>
                                          {opt.label}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  ) : col.id === "tertiaryId" ? (
                                    <Select value={child.tertiaryId}>
                                      {(
                                        tertiaryList[child.secondaryId] || []
                                      ).map((opt) => (
                                        <MenuItem key={opt.id} value={opt.id}>
                                          {opt.label}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  ) : (
                                    String(
                                      child[
                                        col.id as keyof Omit<
                                          RowData,
                                          "children"
                                        >
                                      ] ?? ""
                                    )
                                  )}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                      {/* ========= */}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResizableDivTable;
