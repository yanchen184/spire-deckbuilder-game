import React, { useEffect, useMemo, useRef } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { FLOORS_PER_ACT, LANES, reachableNodes } from '../../game/map';
import { tr } from '../../i18n';
import { charName } from '../../i18n/text';
import Icon from '../art/Icon';
import Portrait from '../art/Portrait';
import { artUrl } from '../art/artUrl';
import RunBar from '../run/RunBar';
import { ACT_NAME, NODE_LABEL } from '../run/runText';
import { sfx } from '../combat/fx/sfx';
import './MapScreen.css';

const BACKDROP = artUrl('backdrops', 'stair');
const WIDTH = 100;
const HEIGHT = 100;
const EDGE_X = 12;
const EDGE_Y = 8;

/** 節點在地圖上的百分比座標；第一層在最下面。 */
const place = ({ floor, lane }) => ({
  x: EDGE_X + (lane / (LANES - 1)) * (WIDTH - EDGE_X * 2),
  y: HEIGHT - EDGE_Y - (((floor - 1) % FLOORS_PER_ACT) / (FLOORS_PER_ACT - 1)) * (HEIGHT - EDGE_Y * 2),
});

const MapPaths = ({ nodes, visited, open, nodeId }) => {
  const at = Object.fromEntries(nodes.map((node) => [node.id, place(node)]));
  return (
    <svg className="map-paths" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
      {nodes.flatMap((node) => node.next.map((id) => {
        const walked = visited.includes(node.id) && visited.includes(id);
        const next = node.id === nodeId && open.includes(id);
        return (
          <line
            key={`${node.id}-${id}`}
            className={`map-path${walked ? ' walked' : ''}${next ? ' next' : ''}`}
            x1={at[node.id].x} y1={at[node.id].y} x2={at[id].x} y2={at[id].y}
          />
        );
      }))}
    </svg>
  );
};

const MapScreen = () => {
  const { map, nodeId, visited = [], player, enterNode } = useGameContext();
  const nodes = useMemo(() => map.rows.flat(), [map]);
  const open = reachableNodes(map, nodeId);
  const firstOpen = useRef(null);

  useEffect(() => { firstOpen.current?.focus({ preventScroll: true }); }, [nodeId]);

  const enter = (id) => {
    sfx('step');
    enterNode(id);
  };

  return (
    <div className="map-screen">
      <RunBar />
      <div className="map-body" style={BACKDROP ? { '--stage-backdrop': `url("${BACKDROP}")` } : undefined}>
        <aside className="map-side">
          <p className="map-act">{tr(`第 ${map.act} 段`, `Act ${map.act}`)}</p>
          <h2>{tr(...ACT_NAME[map.act - 1])}</h2>
          <p className="map-tip">{tr('選亮起的節點往上走', 'Pick a glowing step to climb')}</p>
          <ul className="map-legend">
            {Object.entries(NODE_LABEL).map(([type, label]) => <li key={type}><Icon id={`node-${type}`} />{tr(...label)}</li>)}
          </ul>
        </aside>
        <div className="map-board">
          <MapPaths nodes={nodes} visited={visited} open={open} nodeId={nodeId} />
          {nodes.map((node) => {
            const { x, y } = place(node);
            const canEnter = open.includes(node.id);
            const here = node.id === nodeId;
            const label = tr(`第 ${node.floor} 層：${NODE_LABEL[node.type][0]}`, `Floor ${node.floor}: ${NODE_LABEL[node.type][1]}`);
            const classes = ['map-node', `type-${node.type}`, canEnter && 'is-open', visited.includes(node.id) && 'is-visited', here && 'is-here'];
            return (
              <button
                key={node.id}
                ref={node.id === open[0] ? firstOpen : undefined}
                type="button"
                className={classes.filter(Boolean).join(' ')}
                style={{ left: `${x}%`, top: `${y}%` }}
                disabled={!canEnter}
                aria-label={label}
                title={label}
                onClick={() => enter(node.id)}
              >
                <Icon id={`node-${node.type}`} />
                {here && <Portrait kind="heroes" id={player.id} label={charName(player)} color={player.color} className="map-pawn" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MapScreen;
