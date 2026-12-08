import sys, s3fs, pyarrow.parquet as pq, pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow as pa, time
theme,typ,x0,y0,x1,y1,out=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:7]),sys.argv[7]
fs=s3fs.S3FileSystem(anon=True,client_kwargs={'region_name':'us-west-2'})
base=f"overturemaps-us-west-2/release/2026-11-18.0/theme={theme}/type={typ}/"
files=[f for f in fs.ls(base) if f.endswith('.parquet')]
print(len(files),'files',flush=True)
tabs=[];t=time.time()
for f in files:
    pf=pq.ParquetFile(fs.open(f,'rb',block_size=1<<20,cache_type='readahead'))
    md=pf.metadata;sch=pf.schema_arrow
    # find bbox stat columns
    names=[md.schema.column(i).path for i in range(md.num_columns)]
    ix={n:names.index(n) for n in ['bbox.xmin','bbox.xmax','bbox.ymin','bbox.ymax']}
    rgs=[]
    for r in range(md.num_row_groups):
        g=md.row_group(r);s={k:g.column(i).statistics for k,i in ix.items()}
        if s['bbox.xmin'].min>x1 or s['bbox.xmax'].max<x0 or s['bbox.ymin'].min>y1 or s['bbox.ymax'].max<y0: continue
        rgs.append(r)
    if not rgs: continue
    print(f.split('/')[-1][:14],len(rgs),'/',md.num_row_groups,round(time.time()-t),flush=True)
    for r in rgs:
        tb=pf.read_row_group(r)
        b=tb['bbox'].combine_chunks()
        m=pc.and_(pc.and_(pc.less_equal(pc.struct_field(b,'xmin'),x1),pc.greater_equal(pc.struct_field(b,'xmax'),x0)),pc.and_(pc.less_equal(pc.struct_field(b,'ymin'),y1),pc.greater_equal(pc.struct_field(b,'ymax'),y0)))
        tb=tb.filter(m)
        if tb.num_rows: tabs.append(tb)
if tabs:
    T=pa.concat_tables(tabs,promote_options='default');pq.write_table(T,out);print('rows',T.num_rows)
else: print('rows 0')
