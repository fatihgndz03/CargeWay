import bpy
bpy.ops.wm.open_mainfile(filepath='/home/claude/video/sahne.blend')
S=bpy.context.scene; S.render.filepath='####'
S.render.use_overwrite=False; S.render.use_placeholder=True
bpy.ops.render.render(animation=True)
print('BITTI')
