import { registerBlockType } from '@wordpress/blocks';
import {
  useBlockProps,
  InspectorControls,
  RichText,
} from '@wordpress/block-editor';
import {
  PanelBody,
  RangeControl,
  Button,
  ToggleControl,
  ColorPicker,
} from '@wordpress/components';
import { Fragment, useEffect } from '@wordpress/element';
import './style.css';

registerBlockType('custom/grid-table', {
  title: 'Grid Tabulka',
  icon: 'table-col-after',
  category: 'layout',
  attributes: {
    rows: { type: 'number', default: 2 },
    columns: { type: 'number', default: 2 },
    cells: { type: 'array', default: [] },          
    columnWidths: { type: 'array', default: ['50%'] }, // start: 50% / 50%
    showBorders: { type: 'boolean', default: true },
    alternateRowColors: { type: 'boolean', default: false },
    borderWidth: { type: 'string', default: '1px' },
    borderColor: { type: 'string', default: '#ccc' },
  },

  edit({ attributes, setAttributes }) {
    const {
      rows,
      columns,
      cells,
      columnWidths,
      showBorders,
      alternateRowColors,
      borderWidth,
      borderColor,
    } = attributes;

    // Udržování rozměrů cells a columnWidths při změně počtu řádků/sloupců
    useEffect(() => {
      let updated = Array.from({ length: rows }, (_, r) =>
        cells[r]
          ? [...cells[r].slice(0, columns), ...Array(Math.max(columns - (cells[r]?.length || 0), 0)).fill('')]
          : Array(columns).fill('')
      );

      let newWidths = [...columnWidths];
      if (newWidths.length < columns - 1) {
        newWidths = [...newWidths, ...Array(columns - 1 - newWidths.length).fill('')];
      } else if (newWidths.length > columns - 1) {
        newWidths = newWidths.slice(0, columns - 1);
      }

      // pokud jsou všechny prázdné nebo 0 → rovnoměrně rozděl
      const widthsAreEmptyOrZero = newWidths.every(
        (w) => !w || parseInt(String(w).replace('%', '')) === 0
      );
      if (widthsAreEmptyOrZero && columns > 1) {
        const even = Math.floor(100 / columns); 
        newWidths = Array(columns - 1).fill(`${even}%`);
      }

      setAttributes({ cells: updated, columnWidths: newWidths });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rows, columns]);

    const updateCell = (r, c, value) => {
      const updated = cells.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? value : cell))
      );
      setAttributes({ cells: updated });
    };

    // dopočítání šířek sloupců – poslední = 100 - součet ostatních
    const computedWidths = (() => {
      const numeric = columnWidths.map((w) => parseInt(String(w).replace('%', '')) || 0);
      const total = numeric.reduce((acc, v) => acc + v, 0);
      const lastWidth = Math.max(100 - total, 0);
      return [...numeric.map((n) => `${n}%`), `${lastWidth}%`];
    })();

    const blockProps = useBlockProps();

    return (
      <Fragment>
        <InspectorControls>
          <PanelBody title="Nastavení tabulky">
            <RangeControl
              label="Počet sloupců"
              value={columns}
              min={1}
              max={12}
              onChange={(val) => setAttributes({ columns: val })}
            />
            <RangeControl
              label="Počet řádků"
              value={rows}
              min={1}
              max={100}
              onChange={(val) => setAttributes({ rows: val })}
            />
            <ToggleControl
              label="Zobrazit ohraničení"
              checked={showBorders}
              onChange={(val) => setAttributes({ showBorders: val })}
            />
            <ToggleControl
              label="Střídání barevnosti řádků"
              checked={alternateRowColors}
              onChange={(val) => setAttributes({ alternateRowColors: val })}
            />
            <RangeControl
              label="Tloušťka ohraničení (px)"
              value={parseInt(String(borderWidth).replace('px', ''))}
              min={0}
              max={10}
              onChange={(val) => setAttributes({ borderWidth: `${val}px` })}
            />
            <p>Barva ohraničení</p>
            <ColorPicker
              color={borderColor}
              onChangeComplete={(val) => setAttributes({ borderColor: val?.hex || borderColor })}
              disableAlpha
            />
          </PanelBody>

          <PanelBody title="Šířky sloupců (%)" initialOpen={false}>
            {Array.from({ length: Math.max(columns - 1, 0) }).map((_, index) => (
              <RangeControl
                key={index}
                label={`Sloupec ${index + 1}`}
                value={parseInt(String(columnWidths[index] || '').replace('%', '')) || 0}
                min={5}
                max={100}
                onChange={(val) => {
                  const updated = [...columnWidths];
                  updated[index] = `${val}%`;
                  setAttributes({ columnWidths: updated });
                }}
              />
            ))}
            <p><em>Poslední sloupec se dopočítá automaticky.</em></p>
          </PanelBody>
        </InspectorControls>

        <div {...blockProps}>
          <div
            className="grid-table"
            style={{
              display: 'grid',
              gridTemplateColumns: computedWidths.join(' '),
              gap: '0px',
            }}
          >
            {cells.map((row, rIdx) =>
              row.map((cell, cIdx) => {
                const isLast = cIdx === columns - 1;
                return (
                  <RichText
                    key={`${rIdx}-${cIdx}`}
                    tagName="div"
                    value={cell}
                    onChange={(val) => updateCell(rIdx, cIdx, val)}
                    allowedFormats={['core/bold', 'core/italic', 'core/link']}
                    placeholder="Text…"
                    className={`grid-cell${isLast ? ' last-column' : ''}`}
                    style={{
                      padding: '8px',
                      minHeight: '40px',
                      background: alternateRowColors && rIdx % 2 === 1 ? '#f9f9f9' : '#fff',
                      border: showBorders ? `${borderWidth} solid ${borderColor}` : 'none',
                    }}
                  />
                );
              })
            )}
          </div>

          <div style={{ marginTop: 16 }}>
            <Button
              variant="primary"
              onClick={() => {
                setAttributes({
                  rows: rows + 1,
                  cells: [...cells, Array(columns).fill('')],
                });
              }}
              style={{ marginRight: 8 }}
            >
              Přidat řádek
            </Button>

            <Button
              variant="secondary"
              onClick={() => {
                if (rows <= 1) return;
                setAttributes({
                  rows: rows - 1,
                  cells: cells.slice(0, -1),
                });
              }}
              style={{ marginRight: 16 }}
            >
              Odebrat řádek
            </Button>

            <Button
              variant="primary"
              onClick={() => {
                setAttributes({
                  columns: columns + 1,
                  cells: cells.map((row) => [...row, '']),
                  columnWidths: [...columnWidths, ''],
                });
              }}
              style={{ marginRight: 8 }}
            >
              Přidat sloupec
            </Button>

            <Button
              variant="secondary"
              onClick={() => {
                if (columns <= 1) return;
                setAttributes({
                  columns: columns - 1,
                  cells: cells.map((row) => row.slice(0, -1)),
                  columnWidths: columnWidths.slice(0, -1),
                });
              }}
            >
              Odebrat sloupec
            </Button>
          </div>
        </div>
      </Fragment>
    );
  },

  save() {
    return null; // renderuje PHP (render.php)
  },
});