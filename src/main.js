(() => {
  const W = 800, H = 600;
  const gameState = { score: 0, time: 60, shots: 0, makes: 0, running: true };
  const touch = { up:false, down:false, left:false, right:false };
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));

  class CourtScene extends Phaser.Scene {
    constructor(){ super("Court"); }
    create(){
      this.drawCourt();
      this.hoop = {x:W/2,y:91};
      this.player = this.add.circle(W/2, H-112, 17, 0x5ce1c0).setStrokeStyle(3,0xeafffa);
      this.playerGlow = this.add.circle(W/2,H-112,25,0x5ce1c0,0.12);
      this.ball = this.add.circle(W/2,H-139,8,0xf28b42).setStrokeStyle(2,0x542d19);
      this.ball.setDepth(5); this.player.setDepth(4); this.playerGlow.setDepth(3);
      this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE");
      this.scoreText = this.add.text(28,22,"0",{fontFamily:"Arial",fontSize:"38px",fontStyle:"bold",color:"#ffffff"});
      this.timeText = this.add.text(W-28,27,"1:00",{fontFamily:"Arial",fontSize:"25px",fontStyle:"bold",color:"#ffffff"}).setOrigin(1,0);
      this.status = this.add.text(W/2,30,"CHECK BALL",{fontFamily:"Arial",fontSize:"12px",fontStyle:"bold",color:"#5ce1c0",letterSpacing:3}).setOrigin(.5,0);
      this.sub = this.add.text(W/2,55,"MOVE INTO SPACE  •  SHOOT",{fontFamily:"Arial",fontSize:"10px",color:"#b4c6d9",letterSpacing:1.5}).setOrigin(.5,0);
      this.stats = this.add.text(28,70,"FG 0/0",{fontFamily:"Arial",fontSize:"12px",color:"#a9bed3"});
      this.message = this.add.text(W/2,H/2,"",{fontFamily:"Arial",fontSize:"27px",fontStyle:"bold",color:"#ffffff",align:"center",stroke:"#07111e",strokeThickness:5}).setOrigin(.5).setDepth(20);
      this.input.keyboard.on("keydown-SPACE",()=>this.shoot());
      document.getElementById("shoot-button").addEventListener("pointerdown",()=>this.shoot());
      this.time.addEvent({delay:1000,loop:true,callback:()=>{
        if(!gameState.running)return;
        gameState.time--;
        this.timeText.setText("0:"+String(gameState.time).padStart(2,"0"));
        if(gameState.time<=0)this.finish();
      }});
      this.flash("YOU'RE UP. MAKE IT COUNT.");
    }
    drawCourt(){
      const g=this.add.graphics();
      g.fillGradientStyle(0x173b4a,0x173b4a,0x102c3b,0x102c3b,1);g.fillRect(0,0,W,H);
      g.fillStyle(0x1b4650,.35);g.fillRect(0,0,W,H);
      g.lineStyle(3,0xd7e9e3,.72);g.strokeRect(18,18,W-36,H-36);
      g.lineStyle(2,0xd7e9e3,.55);
      g.strokeCircle(W/2,H/2,64);g.lineBetween(18,H/2,W-18,H/2);
      g.strokeRect(W/2-145,18,290,190);g.strokeRect(W/2-145,18,290,190);
      g.strokeCircle(W/2,208,61);
      g.lineBetween(W/2-92,40,W/2-92,130);g.lineBetween(W/2+92,40,W/2+92,130);
      g.lineStyle(4,0xf28b42,1);g.strokeCircle(W/2,92,19);g.lineStyle(5,0xeaf4ed,1);g.lineBetween(W/2-25,67,W/2+25,67);
      g.lineStyle(2,0xd7e9e3,.5);g.strokeCircle(W/2,H-112,180);
      g.lineStyle(1,0xd7e9e3,.3);g.strokeCircle(W/2,H-112,245);
      this.add.text(28,H-38,"THE LEGACY  /  TRAINING GYM",{fontFamily:"Arial",fontSize:"10px",color:"#b5d0d0",letterSpacing:2});
    }
    flash(text){this.status.setText(text);this.status.setColor("#5ce1c0");}
    shoot(){
      if(!gameState.running||this.shooting)return;
      const p=this.player;
      const dx=this.hoop.x-p.x,dy=this.hoop.y-p.y;
      const distance=Math.hypot(dx,dy);
      if(distance<125){this.flash("TOO CLOSE — CREATE SOME SPACE");return;}
      this.shooting=true;gameState.shots++;
      this.stats.setText("FG "+gameState.makes+"/"+gameState.shots);
      this.flash("SHOT UP...");
      const startX=p.x,startY=p.y-22;
      const accuracy=clamp(0.88-(distance-190)/900,0.48,0.88);
      const made=Math.random()<accuracy;
      const endX=this.hoop.x+(made?0:Phaser.Math.Between(-42,42));
      const endY=this.hoop.y+10+(made?0:Phaser.Math.Between(-15,20));
      const flight=this.add.circle(startX,startY,8,0xf28b42).setStrokeStyle(2,0x542d19).setDepth(10);
      this.tweens.add({targets:flight,x:endX,y:endY-70,scale:1.35,duration:520,ease:"Sine.easeOut",onComplete:()=>{
        this.tweens.add({targets:flight,y:endY,scale:.65,duration:260,ease:"Bounce.easeOut",onComplete:()=>{
          flight.destroy();
          if(made){
            const points=distance>285?3:2;gameState.score+=points;gameState.makes++;
            this.scoreText.setText(String(gameState.score));this.flash("BUCKET! +"+points);
            this.cameras.main.flash(130,92,225,192,false);
          }else this.flash("NO GOOD. GET THE REBOUND.");
          this.stats.setText("FG "+gameState.makes+"/"+gameState.shots);
          this.time.delayedCall(650,()=>{this.shooting=false;if(gameState.running)this.flash("FIND YOUR SPOT");});
        }});
      }});
    }
    finish(){
      gameState.running=false;this.message.setText("BUZZER.\n"+gameState.score+" POINTS\n\nTAP TO RUN IT BACK");
      this.message.setInteractive(new Phaser.Geom.Rectangle(-190,-90,380,180),Phaser.Geom.Rectangle.Contains);
      this.message.once("pointerdown",()=>{gameState.score=0;gameState.time=60;gameState.shots=0;gameState.makes=0;gameState.running=true;this.scene.restart();});
      this.flash("SESSION COMPLETE");
    }
    update(){
      if(!gameState.running)return;
      const k=this.keys, speed=245;
      let vx=(k.D.isDown||k.RIGHT.isDown||touch.right?1:0)-(k.A.isDown||k.LEFT.isDown||touch.left?1:0);
      let vy=(k.S.isDown||k.DOWN.isDown||touch.down?1:0)-(k.W.isDown||k.UP.isDown||touch.up?1:0);
      const len=Math.hypot(vx,vy)||1;vx/=len;vy/=len;
      if(!this.shooting){this.player.x=clamp(this.player.x+vx*speed/60,48,W-48);this.player.y=clamp(this.player.y+vy*speed/60,245,H-58);}
      this.playerGlow.setPosition(this.player.x,this.player.y);
      if(!this.shooting)this.ball.setPosition(this.player.x,this.player.y-27);
    }
  }

  new Phaser.Game({type:Phaser.AUTO,parent:"game-container",width:W,height:H,backgroundColor:"#173b4a",scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:"arcade",arcade:{debug:false}},scene:[CourtScene],render:{antialias:true,pixelArt:false}});
  document.querySelectorAll("[data-dir]").forEach(button=>{
    const dir=button.dataset.dir;
    const on=e=>{e.preventDefault();touch[dir]=true;};
    const off=e=>{e.preventDefault();touch[dir]=false;};
    button.addEventListener("pointerdown",on);button.addEventListener("pointerup",off);button.addEventListener("pointerleave",off);button.addEventListener("pointercancel",off);
  });
})();