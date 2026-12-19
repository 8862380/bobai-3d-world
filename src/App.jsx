import React, { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sky, Environment } from '@react-three/drei'
import * as THREE from 'three'

function Building({ position, size=[8,5,7], color='#e8dfc9', label }) {
  return <group position={position}>
    <mesh position={[0,size[1]/2,0]} castShadow receiveShadow>
      <boxGeometry args={size}/><meshStandardMaterial color={color}/>
    </mesh>
    <mesh position={[0,size[1]+0.08,0]}>
      <boxGeometry args={[size[0]+.25,.18,size[2]+.25]}/><meshStandardMaterial color="#a84f3d"/>
    </mesh>
    {[-1,1].map((x)=>[-1,1].map((z)=><mesh key={x+':'+z} position={[x*size[0]*.25,size[1]*.55,z*(size[2]/2+.012)]}>
      <boxGeometry args={[1.15,1.35,.06]}/><meshStandardMaterial color="#8dc4d7" roughness={.25}/>
    </mesh>))}
    <mesh position={[0,.95,size[2]/2+.04]}>
      <boxGeometry args={[1.25,1.9,.1]}/><meshStandardMaterial color="#654b3b"/>
    </mesh>
  </group>
}

function Tree({ position, scale=1 }) {
  return <group position={position} scale={scale}>
    <mesh position={[0,1,0]} castShadow><cylinderGeometry args={[.18,.28,2,8]}/><meshStandardMaterial color="#765039"/></mesh>
    <mesh position={[0,2.5,0]} castShadow><sphereGeometry args={[1.15,10,8]}/><meshStandardMaterial color="#438653"/></mesh>
    <mesh position={[.45,2.9,.1]}><sphereGeometry args={[.7,9,7]}/><meshStandardMaterial color="#579b5e"/></mesh>
  </group>
}

function Player({ keys, running, setPosition }) {
  const ref = useRef()
  const direction = useRef(new THREE.Vector3())
  useFrame((_, delta) => {
    if (!ref.current) return
    const x = (keys.current.has('d') || keys.current.has('arrowright') ? 1 : 0) - (keys.current.has('a') || keys.current.has('arrowleft') ? 1 : 0)
    const z = (keys.current.has('s') || keys.current.has('arrowdown') ? 1 : 0) - (keys.current.has('w') || keys.current.has('arrowup') ? 1 : 0)
    direction.current.set(x,0,z)
    if (direction.current.lengthSq() > 0) {
      direction.current.normalize()
      const speed = running ? 9 : 4.8
      ref.current.position.addScaledVector(direction.current, speed * delta)
      ref.current.rotation.y = Math.atan2(direction.current.x, direction.current.z)
      setPosition([ref.current.position.x, ref.current.position.z])
    }
  })
  return <group ref={ref} position={[0,0,2]}>
    <mesh position={[0,1.15,0]} castShadow><capsuleGeometry args={[.38,.85,5,8]}/><meshStandardMaterial color="#2563eb"/></mesh>
    <mesh position={[0,2,0]} castShadow><sphereGeometry args={[.3,16,12]}/><meshStandardMaterial color="#efc6a4"/></mesh>
    <mesh position={[0,2.22,0]}><sphereGeometry args={[.31,16,8,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#26354b"/></mesh>
  </group>
}

function World({ keys, running, setPosition }) {
  const trees = [[-15,0,-10],[-14,0,0],[-15,0,12],[15,0,-12],[15,0,0],[15,0,12],[-4,0,-17],[5,0,-17]]
  return <>
    <Sky sunPosition={[80,30,30]} turbidity={7} rayleigh={2}/>
    <ambientLight intensity={1.1}/>
    <directionalLight position={[20,30,10]} intensity={2.1} castShadow shadow-mapSize={[2048,2048]}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,0]} receiveShadow><planeGeometry args={[180,180]}/><meshStandardMaterial color="#78966b"/></mesh>
    <mesh position={[0,.01,0]}><boxGeometry args={[12,.04,180]}/><meshStandardMaterial color="#454b50"/></mesh>
    <mesh position={[0,.035,0]}><boxGeometry args={[.16,.02,180]}/><meshStandardMaterial color="#f3d77b"/></mesh>
    <mesh position={[-25,.01,-8]}><boxGeometry args={[28,.04,9]}/><meshStandardMaterial color="#555b60"/></mesh>
    <Building position={[-12,0,-27]} size={[17,9,10]} color="#e6dfcf"/>
    <Building position={[12,0,-29]} size={[13,7,10]} color="#d8e0d7"/>
    <Building position={[-25,0,15]} size={[10,5,9]} color="#e5c9a7"/>
    <Building position={[25,0,18]} size={[12,6,10]} color="#e4d7c2"/>
    <Building position={[0,0,-43]} size={[28,11,9]} color="#e7dfce"/>
    {trees.map((p,i)=><Tree key={i} position={p} scale={.8+(i%3)*.13}/>)}
    <Player keys={keys} running={running} setPosition={setPosition}/>
  </>
}

export default function App() {
  const [started,setStarted] = useState(false)
  const [running,setRunning] = useState(false)
  const [position,setPosition] = useState([0,2])
  const [showMap,setShowMap] = useState(false)
  const keys = useRef(new Set())
  useEffect(()=>{
    const down=e=>{const k=e.key.toLowerCase(); keys.current.add(k); if(k==='shift')setRunning(true); if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()}
    const up=e=>{keys.current.delete(e.key.toLowerCase()); if(e.key==='Shift')setRunning(false)}
    window.addEventListener('keydown',down); window.addEventListener('keyup',up)
    return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)}
  },[])
  const hold=(key,on)=>{if(on)keys.current.add(key);else keys.current.delete(key)}
  return <main className="game-shell">
    <Canvas shadows camera={{position:[0,8,13],fov:58}} dpr={[1,2]}>
      <World keys={keys} running={running} setPosition={setPosition}/>
      <Environment preset="park"/>
    </Canvas>
    <header className="topbar"><div className="brand"><span className="brand-mark">B</span><span>博白县中学</span><small>BOBAI ONLINE</small></div><div className="weather">◐ 盈凸月　 20:18</div></header>
    <div className="mini-map"><div className="map-road road-a"/><div className="map-road road-b"/><span className="map-pin">▲</span><small>博白县</small></div>
    <section className="left-hud"><div className="help-title">操作指南</div><p><kbd>W A S D</kbd> 移动</p><p><kbd>Shift</kbd> 疾跑</p><p><kbd>Space</kbd> 跳跃（开发中）</p><p><kbd>M</kbd> 地图　 <kbd>Esc</kbd> 菜单</p></section>
    <div className="bottom-hud"><span>步行状态</span><strong>速度　{running?'9':'5'} km/h</strong></div>
    <button className="map-button" onClick={()=>setShowMap(!showMap)}>地图 M</button>
    {showMap && <div className="map-panel"><button onClick={()=>setShowMap(false)}>×</button><h3>博白县 · 区域地图</h3><p>当前为游戏原型地图。后续将接入真实博白地理数据。</p><div className="map-placeholder">博白县探索区域</div></div>}
    <div className="touch-pad">
      <div className="pad-row"><button onTouchStart={()=>hold('w',true)} onTouchEnd={()=>hold('w',false)}>▲</button></div>
      <div className="pad-row"><button onTouchStart={()=>hold('a',true)} onTouchEnd={()=>hold('a',false)}>◀</button><button onTouchStart={()=>hold('s',true)} onTouchEnd={()=>hold('s',false)}>▼</button><button onTouchStart={()=>hold('d',true)} onTouchEnd={()=>hold('d',false)}>▶</button></div>
    </div>
    <button className="run-button" onTouchStart={()=>setRunning(true)} onTouchEnd={()=>setRunning(false)} onMouseDown={()=>setRunning(true)} onMouseUp={()=>setRunning(false)}>疾跑</button>
    {!started && <div className="menu-screen"><div className="menu-card"><div className="menu-logo">BOBAI <b>ONLINE</b></div><p className="menu-sub">广西 · 博白开放世界</p><button className="primary" onClick={()=>setStarted(true)}>开始游戏</button><button onClick={()=>setStarted(true)}>继续游戏</button><button onClick={()=>setStarted(true)}>单人探索</button><div className="menu-foot">EARLY ACCESS · 游戏原型 0.1</div></div></div>}
  </main>
}