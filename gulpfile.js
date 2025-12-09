var gulp = require('gulp');

gulp.task('copy:resources', function () {
    return gulp.src(['nodes/**/*.{png,svg,json,html}'])
        .pipe(gulp.dest('dist/nodes'));
});
