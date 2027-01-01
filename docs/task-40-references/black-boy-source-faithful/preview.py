import bpy,sys,math
from mathutils import Vector
from pathlib import Path
p=Path(sys.argv[sys.argv.index('--')+1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(p/'BlackBoy_Refined.glb'))
scene=bpy.context.scene
rig=next(o for o in bpy.data.objects if o.type=='ARMATURE')
print('bones',len(rig.data.bones),'actions',[a.name for a in bpy.data.actions],flush=True)
for o in bpy.data.objects:
 if o.animation_data:
  o.animation_data.action=None
  for t in o.animation_data.nla_tracks:t.mute=True
scene.frame_set(1)
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.world=bpy.data.worlds.new('world');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.32,.32,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.65
def look(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power,size in [((2,-4,4),375,4),((-3,-2,2.7),175,3),((1,3,3),260,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;look(o,(0,0,.9))
bpy.ops.object.camera_add(location=(0,-4,1.1));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=2.05;scene.camera=cam
scene.render.resolution_x=460;scene.render.resolution_y=620;scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
for name,loc in [('front',(0,-4,1.02)),('threequarter',(2.2,-4,1.45)),('rear',(1.8,4,1.45))]:
 cam.location=loc;look(cam,(0,0,.88));scene.render.filepath=str(p/(name+'.png'));bpy.ops.render.render(write_still=True)
